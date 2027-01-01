#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::signature_consents::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub release_form_id: Uuid,
    pub patient_signature_confirmed: String,
    #[validate(custom(function = "plausible_date"))]
    pub signature_date: Option<Date>,
    pub witness_name: String,
    pub witness_signature_confirmed: String,
    #[validate(custom(function = "plausible_date"))]
    pub witness_date: Option<Date>,
    pub parent_guardian_name: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO signature_consents (release_form_id, \
            patient_signature_confirmed, signature_date, witness_name, \
            witness_signature_confirmed, witness_date, parent_guardian_name) VALUES ($1, \
            $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.release_form_id)
        .bind(&self.patient_signature_confirmed)
        .bind(self.signature_date)
        .bind(&self.witness_name)
        .bind(&self.witness_signature_confirmed)
        .bind(self.witness_date)
        .bind(&self.parent_guardian_name)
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
            "UPDATE signature_consents SET release_form_id = $2, \
            patient_signature_confirmed = $3, signature_date = $4, witness_name = $5, \
            witness_signature_confirmed = $6, witness_date = $7, parent_guardian_name = \
            $8, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.release_form_id)
        .bind(&self.patient_signature_confirmed)
        .bind(self.signature_date)
        .bind(&self.witness_name)
        .bind(&self.witness_signature_confirmed)
        .bind(self.witness_date)
        .bind(&self.parent_guardian_name)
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
    pub release_form_id: PatchValue<Uuid>,
    #[serde(default)]
    pub patient_signature_confirmed: PatchValue<String>,
    #[serde(default)]
    pub signature_date: PatchNullable<Date>,
    #[serde(default)]
    pub witness_name: PatchValue<String>,
    #[serde(default)]
    pub witness_signature_confirmed: PatchValue<String>,
    #[serde(default)]
    pub witness_date: PatchNullable<Date>,
    #[serde(default)]
    pub parent_guardian_name: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            release_form_id: self.release_form_id.apply(current.release_form_id),
            patient_signature_confirmed: self.patient_signature_confirmed.apply(current.patient_signature_confirmed),
            signature_date: self.signature_date.apply(current.signature_date),
            witness_name: self.witness_name.apply(current.witness_name),
            witness_signature_confirmed: self.witness_signature_confirmed.apply(current.witness_signature_confirmed),
            witness_date: self.witness_date.apply(current.witness_date),
            parent_guardian_name: self.parent_guardian_name.apply(current.parent_guardian_name),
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
        .prefix("api/medical-records-release-permission/signature_consents/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
