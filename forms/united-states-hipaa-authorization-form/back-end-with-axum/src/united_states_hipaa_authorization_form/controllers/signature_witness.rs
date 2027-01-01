#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::signature_witnesses::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub hipaa_authorization_id: Uuid,
    pub individual_signature_confirmed: String,
    #[validate(length(max = TEXT_MAX))]
    pub individual_signature_image_uri: String,
    #[validate(custom(function = "plausible_date"))]
    pub signature_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub signed_at_location: String,
    pub parent_guardian_co_signature_required: String,
    pub parent_guardian_name: String,
    pub parent_guardian_signature_confirmed: String,
    #[validate(custom(function = "plausible_date"))]
    pub parent_guardian_signature_date: Option<Date>,
    pub witness_name: String,
    pub witness_signature_confirmed: String,
    #[validate(custom(function = "plausible_date"))]
    pub witness_date: Option<Date>,
    pub witness_role: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO signature_witnesses (hipaa_authorization_id, \
            individual_signature_confirmed, individual_signature_image_uri, \
            signature_date, signed_at_location, parent_guardian_co_signature_required, \
            parent_guardian_name, parent_guardian_signature_confirmed, \
            parent_guardian_signature_date, witness_name, witness_signature_confirmed, \
            witness_date, witness_role) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13) RETURNING *",
        )
        .bind(self.hipaa_authorization_id)
        .bind(&self.individual_signature_confirmed)
        .bind(&self.individual_signature_image_uri)
        .bind(self.signature_date)
        .bind(&self.signed_at_location)
        .bind(&self.parent_guardian_co_signature_required)
        .bind(&self.parent_guardian_name)
        .bind(&self.parent_guardian_signature_confirmed)
        .bind(self.parent_guardian_signature_date)
        .bind(&self.witness_name)
        .bind(&self.witness_signature_confirmed)
        .bind(self.witness_date)
        .bind(&self.witness_role)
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
            "UPDATE signature_witnesses SET hipaa_authorization_id = $2, \
            individual_signature_confirmed = $3, individual_signature_image_uri = $4, \
            signature_date = $5, signed_at_location = $6, \
            parent_guardian_co_signature_required = $7, parent_guardian_name = $8, \
            parent_guardian_signature_confirmed = $9, parent_guardian_signature_date = \
            $10, witness_name = $11, witness_signature_confirmed = $12, witness_date = \
            $13, witness_role = $14, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.hipaa_authorization_id)
        .bind(&self.individual_signature_confirmed)
        .bind(&self.individual_signature_image_uri)
        .bind(self.signature_date)
        .bind(&self.signed_at_location)
        .bind(&self.parent_guardian_co_signature_required)
        .bind(&self.parent_guardian_name)
        .bind(&self.parent_guardian_signature_confirmed)
        .bind(self.parent_guardian_signature_date)
        .bind(&self.witness_name)
        .bind(&self.witness_signature_confirmed)
        .bind(self.witness_date)
        .bind(&self.witness_role)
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
    pub hipaa_authorization_id: PatchValue<Uuid>,
    #[serde(default)]
    pub individual_signature_confirmed: PatchValue<String>,
    #[serde(default)]
    pub individual_signature_image_uri: PatchValue<String>,
    #[serde(default)]
    pub signature_date: PatchNullable<Date>,
    #[serde(default)]
    pub signed_at_location: PatchValue<String>,
    #[serde(default)]
    pub parent_guardian_co_signature_required: PatchValue<String>,
    #[serde(default)]
    pub parent_guardian_name: PatchValue<String>,
    #[serde(default)]
    pub parent_guardian_signature_confirmed: PatchValue<String>,
    #[serde(default)]
    pub parent_guardian_signature_date: PatchNullable<Date>,
    #[serde(default)]
    pub witness_name: PatchValue<String>,
    #[serde(default)]
    pub witness_signature_confirmed: PatchValue<String>,
    #[serde(default)]
    pub witness_date: PatchNullable<Date>,
    #[serde(default)]
    pub witness_role: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            hipaa_authorization_id: self.hipaa_authorization_id.apply(current.hipaa_authorization_id),
            individual_signature_confirmed: self.individual_signature_confirmed.apply(current.individual_signature_confirmed),
            individual_signature_image_uri: self.individual_signature_image_uri.apply(current.individual_signature_image_uri),
            signature_date: self.signature_date.apply(current.signature_date),
            signed_at_location: self.signed_at_location.apply(current.signed_at_location),
            parent_guardian_co_signature_required: self.parent_guardian_co_signature_required.apply(current.parent_guardian_co_signature_required),
            parent_guardian_name: self.parent_guardian_name.apply(current.parent_guardian_name),
            parent_guardian_signature_confirmed: self.parent_guardian_signature_confirmed.apply(current.parent_guardian_signature_confirmed),
            parent_guardian_signature_date: self.parent_guardian_signature_date.apply(current.parent_guardian_signature_date),
            witness_name: self.witness_name.apply(current.witness_name),
            witness_signature_confirmed: self.witness_signature_confirmed.apply(current.witness_signature_confirmed),
            witness_date: self.witness_date.apply(current.witness_date),
            witness_role: self.witness_role.apply(current.witness_role),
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
        .prefix("api/united-states-hipaa-authorization-form/signature_witnesses/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
