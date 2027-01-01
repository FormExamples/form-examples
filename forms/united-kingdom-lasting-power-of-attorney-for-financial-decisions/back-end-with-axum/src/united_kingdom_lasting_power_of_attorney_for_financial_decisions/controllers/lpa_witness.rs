//! Lpa witness module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpa_witnesses::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Signature id.
    pub signature_id: Uuid,
    /// Witness person id.
    pub witness_person_id: Uuid,
    /// Witness signature blob path.
    #[validate(length(max = TEXT_MAX))]
    pub witness_signature_blob_path: String,
    /// Witnessed on.
    #[validate(custom(function = "plausible_date"))]
    pub witnessed_on: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpa_witnesses (signature_id, witness_person_id, \
            witness_signature_blob_path, witnessed_on) VALUES ($1, $2, $3, $4) RETURNING \
            *",
        )
        .bind(self.signature_id)
        .bind(self.witness_person_id)
        .bind(&self.witness_signature_blob_path)
        .bind(self.witnessed_on)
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
            "UPDATE lpa_witnesses SET signature_id = $2, witness_person_id = $3, \
            witness_signature_blob_path = $4, witnessed_on = $5, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($6::timestamptz IS NULL OR updated_at = $6) RETURNING *",
        )
        .bind(id)
        .bind(self.signature_id)
        .bind(self.witness_person_id)
        .bind(&self.witness_signature_blob_path)
        .bind(self.witnessed_on)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub signature_id: PatchValue<Uuid>,
    #[serde(default)]
    pub witness_person_id: PatchValue<Uuid>,
    #[serde(default)]
    pub witness_signature_blob_path: PatchValue<String>,
    #[serde(default)]
    pub witnessed_on: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            signature_id: self.signature_id.apply(current.signature_id),
            witness_person_id: self.witness_person_id.apply(current.witness_person_id),
            witness_signature_blob_path: self.witness_signature_blob_path.apply(current.witness_signature_blob_path),
            witnessed_on: self.witnessed_on.apply(current.witnessed_on),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/lpa_witnesses/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
