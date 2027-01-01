//! Medical operation note procedure controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_operation_note_procedures::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Parameters accepted when creating or updating a medical operation note procedure record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Role.
    pub role: String,
    /// Opcs4 code.
    pub opcs4_code: String,
    /// Name.
    pub name: String,
    /// Description.
    #[validate(length(max = TEXT_MAX))]
    pub description: String,
    /// Laterality.
    pub laterality: String,
    /// Sequence index.
    pub sequence_index: i32,
    /// Medical operation note ID.
    pub medical_operation_note_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_operation_note_procedures (role, opcs4_code, name, \
            description, laterality, sequence_index, medical_operation_note_id) VALUES ($1, \
            $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(&self.role)
        .bind(&self.opcs4_code)
        .bind(&self.name)
        .bind(&self.description)
        .bind(&self.laterality)
        .bind(self.sequence_index)
        .bind(self.medical_operation_note_id)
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
            "UPDATE medical_operation_note_procedures SET role = $2, opcs4_code = $3, \
            name = $4, description = $5, laterality = $6, sequence_index = $7, \
            medical_operation_note_id = $8, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(&self.role)
        .bind(&self.opcs4_code)
        .bind(&self.name)
        .bind(&self.description)
        .bind(&self.laterality)
        .bind(self.sequence_index)
        .bind(self.medical_operation_note_id)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every medical operation note procedure record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new medical operation note procedure record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Role.
    #[serde(default)]
    pub role: PatchValue<String>,
    /// Opcs4 code.
    #[serde(default)]
    pub opcs4_code: PatchValue<String>,
    /// Name.
    #[serde(default)]
    pub name: PatchValue<String>,
    /// Description.
    #[serde(default)]
    pub description: PatchValue<String>,
    /// Laterality.
    #[serde(default)]
    pub laterality: PatchValue<String>,
    /// Sequence index.
    #[serde(default)]
    pub sequence_index: PatchValue<i32>,
    /// Medical operation note ID.
    #[serde(default)]
    pub medical_operation_note_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            role: self.role.apply(current.role),
            opcs4_code: self.opcs4_code.apply(current.opcs4_code),
            name: self.name.apply(current.name),
            description: self.description.apply(current.description),
            laterality: self.laterality.apply(current.laterality),
            sequence_index: self.sequence_index.apply(current.sequence_index),
            medical_operation_note_id: self.medical_operation_note_id.apply(current.medical_operation_note_id),
        }
    }
}

/// Merge patch.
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

/// Update the medical operation note procedure record identified by `id`.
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

/// Remove the medical operation note procedure record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single medical operation note procedure record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the medical operation note procedures resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-operation-note/medical_operation_note_procedures/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
