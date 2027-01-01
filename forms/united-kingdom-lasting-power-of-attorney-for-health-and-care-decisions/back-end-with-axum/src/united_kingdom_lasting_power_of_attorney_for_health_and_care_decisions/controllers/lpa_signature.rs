#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpa_signatures::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub lpa_id: Uuid,
    pub signer_role: String,
    pub signer_id: Option<Uuid>,
    pub signed_at: Option<DateTimeWithTimeZone>,
    pub signature_method: String,
    pub signature_data: Option<Vec<u8>>,
    pub witness_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub witness_address: String,
    pub witness_signed_at: Option<DateTimeWithTimeZone>,
    pub witness_is_attorney: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpa_signatures (lpa_id, signer_role, signer_id, signed_at, \
            signature_method, signature_data, witness_name, witness_address, \
            witness_signed_at, witness_is_attorney) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10) RETURNING *",
        )
        .bind(self.lpa_id)
        .bind(&self.signer_role)
        .bind(self.signer_id)
        .bind(self.signed_at)
        .bind(&self.signature_method)
        .bind(&self.signature_data)
        .bind(&self.witness_name)
        .bind(&self.witness_address)
        .bind(self.witness_signed_at)
        .bind(&self.witness_is_attorney)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE lpa_signatures SET lpa_id = $2, signer_role = $3, signer_id = $4, \
            signed_at = $5, signature_method = $6, signature_data = $7, witness_name = \
            $8, witness_address = $9, witness_signed_at = $10, witness_is_attorney = \
            $11, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.lpa_id)
        .bind(&self.signer_role)
        .bind(self.signer_id)
        .bind(self.signed_at)
        .bind(&self.signature_method)
        .bind(&self.signature_data)
        .bind(&self.witness_name)
        .bind(&self.witness_address)
        .bind(self.witness_signed_at)
        .bind(&self.witness_is_attorney)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub lpa_id: PatchValue<Uuid>,
    #[serde(default)]
    pub signer_role: PatchValue<String>,
    #[serde(default)]
    pub signer_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub signature_method: PatchValue<String>,
    #[serde(default)]
    pub signature_data: PatchNullable<Vec<u8>>,
    #[serde(default)]
    pub witness_name: PatchValue<String>,
    #[serde(default)]
    pub witness_address: PatchValue<String>,
    #[serde(default)]
    pub witness_signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub witness_is_attorney: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            lpa_id: self.lpa_id.apply(current.lpa_id),
            signer_role: self.signer_role.apply(current.signer_role),
            signer_id: self.signer_id.apply(current.signer_id),
            signed_at: self.signed_at.apply(current.signed_at),
            signature_method: self.signature_method.apply(current.signature_method),
            signature_data: self.signature_data.apply(current.signature_data),
            witness_name: self.witness_name.apply(current.witness_name),
            witness_address: self.witness_address.apply(current.witness_address),
            witness_signed_at: self.witness_signed_at.apply(current.witness_signed_at),
            witness_is_attorney: self.witness_is_attorney.apply(current.witness_is_attorney),
        }
    }
}

#[debug_handler]
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    // Write only over the row that was read. If another write got there first,
    // read again and reapply, so that concurrent patches do not undo each other.
    for _ in 0..PATCH_ATTEMPTS {
        let existing = load_item(&ctx, id).await?;
        let read_at = existing.updated_at;
        let merged = patch.clone().apply_to(existing);
        merged.validate().map_err(|e| unprocessable(&e))?;
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpa_signatures/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
