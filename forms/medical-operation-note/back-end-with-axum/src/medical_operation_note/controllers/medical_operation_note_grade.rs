//! Medical operation note grade controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_operation_note_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Parameters accepted when creating or updating a medical operation note grade record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Computed composite risk.
    pub computed_composite_risk: String,
    /// Final composite risk.
    pub final_composite_risk: String,
    /// Override reason.
    pub override_reason: String,
    /// Worst clavien dindo grade.
    pub worst_clavien_dindo_grade: String,
    /// Asa physical status.
    pub asa_physical_status: String,
    /// Blood loss band.
    pub blood_loss_band: String,
    /// Counts agreed.
    pub counts_agreed: String,
    /// Never event suspected.
    pub never_event_suspected: String,
    /// Recommendation.
    pub recommendation: String,
    /// Surgeon notes.
    #[validate(length(max = TEXT_MAX))]
    pub surgeon_notes: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Medical operation note ID.
    pub medical_operation_note_id: Uuid,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_operation_note_grades (computed_composite_risk, \
            final_composite_risk, override_reason, worst_clavien_dindo_grade, \
            asa_physical_status, blood_loss_band, counts_agreed, never_event_suspected, \
            recommendation, surgeon_notes, signed_at, graded_at, \
            medical_operation_note_id, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, COALESCE($14, FALSE), \
            COALESCE($15, '[]')) RETURNING *",
        )
        .bind(&self.computed_composite_risk)
        .bind(&self.final_composite_risk)
        .bind(&self.override_reason)
        .bind(&self.worst_clavien_dindo_grade)
        .bind(&self.asa_physical_status)
        .bind(&self.blood_loss_band)
        .bind(&self.counts_agreed)
        .bind(&self.never_event_suspected)
        .bind(&self.recommendation)
        .bind(&self.surgeon_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
        .bind(self.medical_operation_note_id)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE medical_operation_note_grades SET computed_composite_risk = $2, \
            final_composite_risk = $3, override_reason = $4, worst_clavien_dindo_grade = \
            $5, asa_physical_status = $6, blood_loss_band = $7, counts_agreed = $8, \
            never_event_suspected = $9, recommendation = $10, surgeon_notes = $11, \
            signed_at = $12, graded_at = $13, medical_operation_note_id = $14, \
            provisional = COALESCE($15, provisional), missing_items = COALESCE($16, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) \
            RETURNING *",
        )
        .bind(id)
        .bind(&self.computed_composite_risk)
        .bind(&self.final_composite_risk)
        .bind(&self.override_reason)
        .bind(&self.worst_clavien_dindo_grade)
        .bind(&self.asa_physical_status)
        .bind(&self.blood_loss_band)
        .bind(&self.counts_agreed)
        .bind(&self.never_event_suspected)
        .bind(&self.recommendation)
        .bind(&self.surgeon_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
        .bind(self.medical_operation_note_id)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every medical operation note grade record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new medical operation note grade record.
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
    /// Computed composite risk.
    #[serde(default)]
    pub computed_composite_risk: PatchValue<String>,
    /// Final composite risk.
    #[serde(default)]
    pub final_composite_risk: PatchValue<String>,
    /// Override reason.
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    /// Worst clavien dindo grade.
    #[serde(default)]
    pub worst_clavien_dindo_grade: PatchValue<String>,
    /// Asa physical status.
    #[serde(default)]
    pub asa_physical_status: PatchValue<String>,
    /// Blood loss band.
    #[serde(default)]
    pub blood_loss_band: PatchValue<String>,
    /// Counts agreed.
    #[serde(default)]
    pub counts_agreed: PatchValue<String>,
    /// Never event suspected.
    #[serde(default)]
    pub never_event_suspected: PatchValue<String>,
    /// Recommendation.
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    /// Surgeon notes.
    #[serde(default)]
    pub surgeon_notes: PatchValue<String>,
    /// Signed at.
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    /// Graded at.
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    /// Medical operation note ID.
    #[serde(default)]
    pub medical_operation_note_id: PatchValue<Uuid>,
    /// Provisional.
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            computed_composite_risk: self.computed_composite_risk.apply(current.computed_composite_risk),
            final_composite_risk: self.final_composite_risk.apply(current.final_composite_risk),
            override_reason: self.override_reason.apply(current.override_reason),
            worst_clavien_dindo_grade: self.worst_clavien_dindo_grade.apply(current.worst_clavien_dindo_grade),
            asa_physical_status: self.asa_physical_status.apply(current.asa_physical_status),
            blood_loss_band: self.blood_loss_band.apply(current.blood_loss_band),
            counts_agreed: self.counts_agreed.apply(current.counts_agreed),
            never_event_suspected: self.never_event_suspected.apply(current.never_event_suspected),
            recommendation: self.recommendation.apply(current.recommendation),
            surgeon_notes: self.surgeon_notes.apply(current.surgeon_notes),
            signed_at: self.signed_at.apply(current.signed_at),
            graded_at: self.graded_at.apply(current.graded_at),
            medical_operation_note_id: self.medical_operation_note_id.apply(current.medical_operation_note_id),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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

/// Update the medical operation note grade record identified by `id`.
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

/// Remove the medical operation note grade record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single medical operation note grade record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the medical operation note grades resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-operation-note/medical_operation_note_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
