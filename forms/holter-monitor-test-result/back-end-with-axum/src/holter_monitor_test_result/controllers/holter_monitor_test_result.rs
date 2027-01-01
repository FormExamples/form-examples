#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::holter_monitor_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub report_status: String,
    pub monitor_type: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub recording_duration_hours: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub analysed_percent: Option<f64>,
    pub clinical_history: String,
    pub predominant_rhythm: String,
    pub mean_heart_rate_bpm: Option<i32>,
    pub minimum_heart_rate_bpm: Option<i32>,
    pub maximum_heart_rate_bpm: Option<i32>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub longest_pause_seconds: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub ventricular_ectopic_percent: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub supraventricular_ectopic_percent: Option<f64>,
    pub atrial_fibrillation_detected: bool,
    pub significant_pauses: bool,
    pub ventricular_tachycardia: bool,
    pub supraventricular_tachycardia: bool,
    pub high_grade_av_block: bool,
    pub symptom_rhythm_correlation: bool,
    pub normal_study: bool,
    pub findings_narrative: String,
    pub comparison_with_previous: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO holter_monitor_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, monitor_type, performed_date, \
            reported_date, recording_duration_hours, analysed_percent, clinical_history, \
            predominant_rhythm, mean_heart_rate_bpm, minimum_heart_rate_bpm, \
            maximum_heart_rate_bpm, longest_pause_seconds, ventricular_ectopic_percent, \
            supraventricular_ectopic_percent, atrial_fibrillation_detected, \
            significant_pauses, ventricular_tachycardia, supraventricular_tachycardia, \
            high_grade_av_block, symptom_rhythm_correlation, normal_study, \
            findings_narrative, comparison_with_previous, impression, \
            reporting_category, recommended_follow_up, critical_result_communicated, \
            reported_to) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, \
            $29, $30, $31) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(&self.monitor_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(self.recording_duration_hours)
        .bind(self.analysed_percent)
        .bind(&self.clinical_history)
        .bind(&self.predominant_rhythm)
        .bind(self.mean_heart_rate_bpm)
        .bind(self.minimum_heart_rate_bpm)
        .bind(self.maximum_heart_rate_bpm)
        .bind(self.longest_pause_seconds)
        .bind(self.ventricular_ectopic_percent)
        .bind(self.supraventricular_ectopic_percent)
        .bind(self.atrial_fibrillation_detected)
        .bind(self.significant_pauses)
        .bind(self.ventricular_tachycardia)
        .bind(self.supraventricular_tachycardia)
        .bind(self.high_grade_av_block)
        .bind(self.symptom_rhythm_correlation)
        .bind(self.normal_study)
        .bind(&self.findings_narrative)
        .bind(&self.comparison_with_previous)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
            "UPDATE holter_monitor_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, monitor_type = $6, \
            performed_date = $7, reported_date = $8, recording_duration_hours = $9, \
            analysed_percent = $10, clinical_history = $11, predominant_rhythm = $12, \
            mean_heart_rate_bpm = $13, minimum_heart_rate_bpm = $14, \
            maximum_heart_rate_bpm = $15, longest_pause_seconds = $16, \
            ventricular_ectopic_percent = $17, supraventricular_ectopic_percent = $18, \
            atrial_fibrillation_detected = $19, significant_pauses = $20, \
            ventricular_tachycardia = $21, supraventricular_tachycardia = $22, \
            high_grade_av_block = $23, symptom_rhythm_correlation = $24, normal_study = \
            $25, findings_narrative = $26, comparison_with_previous = $27, impression = \
            $28, reporting_category = $29, recommended_follow_up = $30, \
            critical_result_communicated = $31, reported_to = $32, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(&self.monitor_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(self.recording_duration_hours)
        .bind(self.analysed_percent)
        .bind(&self.clinical_history)
        .bind(&self.predominant_rhythm)
        .bind(self.mean_heart_rate_bpm)
        .bind(self.minimum_heart_rate_bpm)
        .bind(self.maximum_heart_rate_bpm)
        .bind(self.longest_pause_seconds)
        .bind(self.ventricular_ectopic_percent)
        .bind(self.supraventricular_ectopic_percent)
        .bind(self.atrial_fibrillation_detected)
        .bind(self.significant_pauses)
        .bind(self.ventricular_tachycardia)
        .bind(self.supraventricular_tachycardia)
        .bind(self.high_grade_av_block)
        .bind(self.symptom_rhythm_correlation)
        .bind(self.normal_study)
        .bind(&self.findings_narrative)
        .bind(&self.comparison_with_previous)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub originating_request_reference: PatchValue<String>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub monitor_type: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub recording_duration_hours: PatchNullable<f64>,
    #[serde(default)]
    pub analysed_percent: PatchNullable<f64>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub predominant_rhythm: PatchValue<String>,
    #[serde(default)]
    pub mean_heart_rate_bpm: PatchNullable<i32>,
    #[serde(default)]
    pub minimum_heart_rate_bpm: PatchNullable<i32>,
    #[serde(default)]
    pub maximum_heart_rate_bpm: PatchNullable<i32>,
    #[serde(default)]
    pub longest_pause_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub ventricular_ectopic_percent: PatchNullable<f64>,
    #[serde(default)]
    pub supraventricular_ectopic_percent: PatchNullable<f64>,
    #[serde(default)]
    pub atrial_fibrillation_detected: PatchValue<bool>,
    #[serde(default)]
    pub significant_pauses: PatchValue<bool>,
    #[serde(default)]
    pub ventricular_tachycardia: PatchValue<bool>,
    #[serde(default)]
    pub supraventricular_tachycardia: PatchValue<bool>,
    #[serde(default)]
    pub high_grade_av_block: PatchValue<bool>,
    #[serde(default)]
    pub symptom_rhythm_correlation: PatchValue<bool>,
    #[serde(default)]
    pub normal_study: PatchValue<bool>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub impression: PatchValue<String>,
    #[serde(default)]
    pub reporting_category: PatchValue<String>,
    #[serde(default)]
    pub recommended_follow_up: PatchValue<String>,
    #[serde(default)]
    pub critical_result_communicated: PatchValue<bool>,
    #[serde(default)]
    pub reported_to: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            originating_request_reference: self.originating_request_reference.apply(current.originating_request_reference),
            report_status: self.report_status.apply(current.report_status),
            monitor_type: self.monitor_type.apply(current.monitor_type),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            recording_duration_hours: self.recording_duration_hours.apply(current.recording_duration_hours),
            analysed_percent: self.analysed_percent.apply(current.analysed_percent),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            predominant_rhythm: self.predominant_rhythm.apply(current.predominant_rhythm),
            mean_heart_rate_bpm: self.mean_heart_rate_bpm.apply(current.mean_heart_rate_bpm),
            minimum_heart_rate_bpm: self.minimum_heart_rate_bpm.apply(current.minimum_heart_rate_bpm),
            maximum_heart_rate_bpm: self.maximum_heart_rate_bpm.apply(current.maximum_heart_rate_bpm),
            longest_pause_seconds: self.longest_pause_seconds.apply(current.longest_pause_seconds),
            ventricular_ectopic_percent: self.ventricular_ectopic_percent.apply(current.ventricular_ectopic_percent),
            supraventricular_ectopic_percent: self.supraventricular_ectopic_percent.apply(current.supraventricular_ectopic_percent),
            atrial_fibrillation_detected: self.atrial_fibrillation_detected.apply(current.atrial_fibrillation_detected),
            significant_pauses: self.significant_pauses.apply(current.significant_pauses),
            ventricular_tachycardia: self.ventricular_tachycardia.apply(current.ventricular_tachycardia),
            supraventricular_tachycardia: self.supraventricular_tachycardia.apply(current.supraventricular_tachycardia),
            high_grade_av_block: self.high_grade_av_block.apply(current.high_grade_av_block),
            symptom_rhythm_correlation: self.symptom_rhythm_correlation.apply(current.symptom_rhythm_correlation),
            normal_study: self.normal_study.apply(current.normal_study),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            impression: self.impression.apply(current.impression),
            reporting_category: self.reporting_category.apply(current.reporting_category),
            recommended_follow_up: self.recommended_follow_up.apply(current.recommended_follow_up),
            critical_result_communicated: self.critical_result_communicated.apply(current.critical_result_communicated),
            reported_to: self.reported_to.apply(current.reported_to),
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
        .prefix("api/holter-monitor-test-result/holter_monitor_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
