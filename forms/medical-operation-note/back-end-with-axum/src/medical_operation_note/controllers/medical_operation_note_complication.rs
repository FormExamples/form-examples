//! Medical operation note complication controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_operation_note_complications::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Parameters accepted when creating or updating a medical operation note complication record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Category.
    pub category: String,
    /// Description.
    #[validate(length(max = TEXT_MAX))]
    pub description: String,
    /// Clavien dindo grade.
    pub clavien_dindo_grade: String,
    /// Onset at.
    pub onset_at: Option<DateTimeWithTimeZone>,
    /// Action taken.
    #[validate(length(max = TEXT_MAX))]
    pub action_taken: String,
    /// Resolved in theatre.
    pub resolved_in_theatre: String,
    /// Reported to governance.
    pub reported_to_governance: String,
    /// Medical operation note ID.
    pub medical_operation_note_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_operation_note_complications (category, description, \
            clavien_dindo_grade, onset_at, action_taken, resolved_in_theatre, \
            reported_to_governance, medical_operation_note_id) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8) RETURNING *",
        )
        .bind(&self.category)
        .bind(&self.description)
        .bind(&self.clavien_dindo_grade)
        .bind(self.onset_at)
        .bind(&self.action_taken)
        .bind(&self.resolved_in_theatre)
        .bind(&self.reported_to_governance)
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
            "UPDATE medical_operation_note_complications SET category = $2, description = \
            $3, clavien_dindo_grade = $4, onset_at = $5, action_taken = $6, \
            resolved_in_theatre = $7, reported_to_governance = $8, \
            medical_operation_note_id = $9, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(&self.category)
        .bind(&self.description)
        .bind(&self.clavien_dindo_grade)
        .bind(self.onset_at)
        .bind(&self.action_taken)
        .bind(&self.resolved_in_theatre)
        .bind(&self.reported_to_governance)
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

/// List every medical operation note complication record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new medical operation note complication record.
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
    /// Category.
    #[serde(default)]
    pub category: PatchValue<String>,
    /// Description.
    #[serde(default)]
    pub description: PatchValue<String>,
    /// Clavien dindo grade.
    #[serde(default)]
    pub clavien_dindo_grade: PatchValue<String>,
    /// Onset at.
    #[serde(default)]
    pub onset_at: PatchNullable<DateTimeWithTimeZone>,
    /// Action taken.
    #[serde(default)]
    pub action_taken: PatchValue<String>,
    /// Resolved in theatre.
    #[serde(default)]
    pub resolved_in_theatre: PatchValue<String>,
    /// Reported to governance.
    #[serde(default)]
    pub reported_to_governance: PatchValue<String>,
    /// Medical operation note ID.
    #[serde(default)]
    pub medical_operation_note_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            clavien_dindo_grade: self.clavien_dindo_grade.apply(current.clavien_dindo_grade),
            onset_at: self.onset_at.apply(current.onset_at),
            action_taken: self.action_taken.apply(current.action_taken),
            resolved_in_theatre: self.resolved_in_theatre.apply(current.resolved_in_theatre),
            reported_to_governance: self.reported_to_governance.apply(current.reported_to_governance),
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

/// Update the medical operation note complication record identified by `id`.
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

/// Remove the medical operation note complication record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single medical operation note complication record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the medical operation note complications resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-operation-note/medical_operation_note_complications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
