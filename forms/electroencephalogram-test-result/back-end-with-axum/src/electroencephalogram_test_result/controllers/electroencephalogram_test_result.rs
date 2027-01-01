#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::electroencephalogram_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub report_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub eeg_type: String,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub recording_duration_minutes: Option<f64>,
    pub recording_quality: String,
    pub clinical_history: String,
    pub comparison_with_previous: String,
    pub background_rhythm: String,
    pub epileptiform_discharges: bool,
    pub focal_slowing: bool,
    pub generalised_slowing: bool,
    pub seizure_recorded: bool,
    pub status_epilepticus: bool,
    pub photoparoxysmal_response: bool,
    pub normal_eeg: bool,
    pub findings_narrative: String,
    pub clinical_correlation: String,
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
            "INSERT INTO electroencephalogram_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            eeg_type, recording_duration_minutes, recording_quality, clinical_history, \
            comparison_with_previous, background_rhythm, epileptiform_discharges, \
            focal_slowing, generalised_slowing, seizure_recorded, status_epilepticus, \
            photoparoxysmal_response, normal_eeg, findings_narrative, \
            clinical_correlation, impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.eeg_type)
        .bind(self.recording_duration_minutes)
        .bind(&self.recording_quality)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(&self.background_rhythm)
        .bind(self.epileptiform_discharges)
        .bind(self.focal_slowing)
        .bind(self.generalised_slowing)
        .bind(self.seizure_recorded)
        .bind(self.status_epilepticus)
        .bind(self.photoparoxysmal_response)
        .bind(self.normal_eeg)
        .bind(&self.findings_narrative)
        .bind(&self.clinical_correlation)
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
            "UPDATE electroencephalogram_test_results SET patient_id = $2, clinician_id = \
            $3, originating_request_reference = $4, report_status = $5, performed_date = \
            $6, reported_date = $7, eeg_type = $8, recording_duration_minutes = $9, \
            recording_quality = $10, clinical_history = $11, comparison_with_previous = \
            $12, background_rhythm = $13, epileptiform_discharges = $14, focal_slowing = \
            $15, generalised_slowing = $16, seizure_recorded = $17, status_epilepticus = \
            $18, photoparoxysmal_response = $19, normal_eeg = $20, findings_narrative = \
            $21, clinical_correlation = $22, impression = $23, reporting_category = $24, \
            recommended_follow_up = $25, critical_result_communicated = $26, reported_to \
            = $27, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.eeg_type)
        .bind(self.recording_duration_minutes)
        .bind(&self.recording_quality)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(&self.background_rhythm)
        .bind(self.epileptiform_discharges)
        .bind(self.focal_slowing)
        .bind(self.generalised_slowing)
        .bind(self.seizure_recorded)
        .bind(self.status_epilepticus)
        .bind(self.photoparoxysmal_response)
        .bind(self.normal_eeg)
        .bind(&self.findings_narrative)
        .bind(&self.clinical_correlation)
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
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub eeg_type: PatchValue<String>,
    #[serde(default)]
    pub recording_duration_minutes: PatchNullable<f64>,
    #[serde(default)]
    pub recording_quality: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub background_rhythm: PatchValue<String>,
    #[serde(default)]
    pub epileptiform_discharges: PatchValue<bool>,
    #[serde(default)]
    pub focal_slowing: PatchValue<bool>,
    #[serde(default)]
    pub generalised_slowing: PatchValue<bool>,
    #[serde(default)]
    pub seizure_recorded: PatchValue<bool>,
    #[serde(default)]
    pub status_epilepticus: PatchValue<bool>,
    #[serde(default)]
    pub photoparoxysmal_response: PatchValue<bool>,
    #[serde(default)]
    pub normal_eeg: PatchValue<bool>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub clinical_correlation: PatchValue<String>,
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
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            eeg_type: self.eeg_type.apply(current.eeg_type),
            recording_duration_minutes: self.recording_duration_minutes.apply(current.recording_duration_minutes),
            recording_quality: self.recording_quality.apply(current.recording_quality),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            background_rhythm: self.background_rhythm.apply(current.background_rhythm),
            epileptiform_discharges: self.epileptiform_discharges.apply(current.epileptiform_discharges),
            focal_slowing: self.focal_slowing.apply(current.focal_slowing),
            generalised_slowing: self.generalised_slowing.apply(current.generalised_slowing),
            seizure_recorded: self.seizure_recorded.apply(current.seizure_recorded),
            status_epilepticus: self.status_epilepticus.apply(current.status_epilepticus),
            photoparoxysmal_response: self.photoparoxysmal_response.apply(current.photoparoxysmal_response),
            normal_eeg: self.normal_eeg.apply(current.normal_eeg),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            clinical_correlation: self.clinical_correlation.apply(current.clinical_correlation),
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
        .prefix("api/electroencephalogram-test-result/electroencephalogram_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
