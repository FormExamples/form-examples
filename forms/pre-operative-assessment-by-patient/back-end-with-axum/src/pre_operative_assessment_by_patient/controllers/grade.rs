//! Grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Pre operative assessment by patient id.
    pub pre_operative_assessment_by_patient_id: Uuid,
    /// Computed asa grade.
    pub computed_asa_grade: String,
    /// Final asa grade.
    pub final_asa_grade: String,
    /// Asa emergency suffix.
    pub asa_emergency_suffix: String,
    /// Override reason.
    pub override_reason: String,
    /// Mallampati class.
    pub mallampati_class: String,
    /// Rcri score.
    pub rcri_score: Option<i32>,
    /// Stopbang score.
    pub stopbang_score: Option<i32>,
    /// Frailty scale.
    pub frailty_scale: Option<i32>,
    /// Composite risk.
    pub composite_risk: String,
    /// Recommendation.
    pub recommendation: String,
    /// Clinician notes.
    #[validate(length(max = TEXT_MAX))]
    pub clinician_notes: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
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
            "INSERT INTO grades (pre_operative_assessment_by_patient_id, \
            computed_asa_grade, final_asa_grade, asa_emergency_suffix, override_reason, \
            mallampati_class, rcri_score, stopbang_score, frailty_scale, composite_risk, \
            recommendation, clinician_notes, signed_at, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, COALESCE($15, FALSE), COALESCE($16, '[]')) RETURNING *",
        )
        .bind(self.pre_operative_assessment_by_patient_id)
        .bind(&self.computed_asa_grade)
        .bind(&self.final_asa_grade)
        .bind(&self.asa_emergency_suffix)
        .bind(&self.override_reason)
        .bind(&self.mallampati_class)
        .bind(self.rcri_score)
        .bind(self.stopbang_score)
        .bind(self.frailty_scale)
        .bind(&self.composite_risk)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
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
            "UPDATE grades SET pre_operative_assessment_by_patient_id = $2, \
            computed_asa_grade = $3, final_asa_grade = $4, asa_emergency_suffix = $5, \
            override_reason = $6, mallampati_class = $7, rcri_score = $8, stopbang_score \
            = $9, frailty_scale = $10, composite_risk = $11, recommendation = $12, \
            clinician_notes = $13, signed_at = $14, graded_at = $15, provisional = \
            COALESCE($16, provisional), missing_items = COALESCE($17, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.pre_operative_assessment_by_patient_id)
        .bind(&self.computed_asa_grade)
        .bind(&self.final_asa_grade)
        .bind(&self.asa_emergency_suffix)
        .bind(&self.override_reason)
        .bind(&self.mallampati_class)
        .bind(self.rcri_score)
        .bind(self.stopbang_score)
        .bind(self.frailty_scale)
        .bind(&self.composite_risk)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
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
    pub pre_operative_assessment_by_patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub computed_asa_grade: PatchValue<String>,
    #[serde(default)]
    pub final_asa_grade: PatchValue<String>,
    #[serde(default)]
    pub asa_emergency_suffix: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub mallampati_class: PatchValue<String>,
    #[serde(default)]
    pub rcri_score: PatchNullable<i32>,
    #[serde(default)]
    pub stopbang_score: PatchNullable<i32>,
    #[serde(default)]
    pub frailty_scale: PatchNullable<i32>,
    #[serde(default)]
    pub composite_risk: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            pre_operative_assessment_by_patient_id: self.pre_operative_assessment_by_patient_id.apply(current.pre_operative_assessment_by_patient_id),
            computed_asa_grade: self.computed_asa_grade.apply(current.computed_asa_grade),
            final_asa_grade: self.final_asa_grade.apply(current.final_asa_grade),
            asa_emergency_suffix: self.asa_emergency_suffix.apply(current.asa_emergency_suffix),
            override_reason: self.override_reason.apply(current.override_reason),
            mallampati_class: self.mallampati_class.apply(current.mallampati_class),
            rcri_score: self.rcri_score.apply(current.rcri_score),
            stopbang_score: self.stopbang_score.apply(current.stopbang_score),
            frailty_scale: self.frailty_scale.apply(current.frailty_scale),
            composite_risk: self.composite_risk.apply(current.composite_risk),
            recommendation: self.recommendation.apply(current.recommendation),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
            signed_at: self.signed_at.apply(current.signed_at),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/pre-operative-assessment-by-patient/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
