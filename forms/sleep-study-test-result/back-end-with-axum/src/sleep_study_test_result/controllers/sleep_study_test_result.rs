#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::sleep_study_test_results::Model;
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
    pub study_type: String,
    pub study_adequacy: String,
    pub clinical_history: String,
    pub comparison_with_previous: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub total_recording_time_hours: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub total_sleep_time_hours: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub apnoea_hypopnoea_index: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub oxygen_desaturation_index: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub minimum_spo2_percent: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub time_below_90_percent_spo2: Option<f64>,
    pub mean_heart_rate_bpm: Option<i32>,
    pub osa_severity: String,
    pub obstructive_sleep_apnoea: bool,
    pub central_sleep_apnoea: bool,
    pub periodic_limb_movements: bool,
    pub nocturnal_hypoventilation: bool,
    pub significant_desaturation: bool,
    pub normal_study: bool,
    pub findings_narrative: String,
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
            "INSERT INTO sleep_study_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            study_type, study_adequacy, clinical_history, comparison_with_previous, \
            total_recording_time_hours, total_sleep_time_hours, apnoea_hypopnoea_index, \
            oxygen_desaturation_index, minimum_spo2_percent, time_below_90_percent_spo2, \
            mean_heart_rate_bpm, osa_severity, obstructive_sleep_apnoea, \
            central_sleep_apnoea, periodic_limb_movements, nocturnal_hypoventilation, \
            significant_desaturation, normal_study, findings_narrative, impression, \
            reporting_category, recommended_follow_up, critical_result_communicated, \
            reported_to) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, \
            $29, $30) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.study_type)
        .bind(&self.study_adequacy)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(self.total_recording_time_hours)
        .bind(self.total_sleep_time_hours)
        .bind(self.apnoea_hypopnoea_index)
        .bind(self.oxygen_desaturation_index)
        .bind(self.minimum_spo2_percent)
        .bind(self.time_below_90_percent_spo2)
        .bind(self.mean_heart_rate_bpm)
        .bind(&self.osa_severity)
        .bind(self.obstructive_sleep_apnoea)
        .bind(self.central_sleep_apnoea)
        .bind(self.periodic_limb_movements)
        .bind(self.nocturnal_hypoventilation)
        .bind(self.significant_desaturation)
        .bind(self.normal_study)
        .bind(&self.findings_narrative)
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
            "UPDATE sleep_study_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, study_type = $8, study_adequacy = $9, clinical_history = \
            $10, comparison_with_previous = $11, total_recording_time_hours = $12, \
            total_sleep_time_hours = $13, apnoea_hypopnoea_index = $14, \
            oxygen_desaturation_index = $15, minimum_spo2_percent = $16, \
            time_below_90_percent_spo2 = $17, mean_heart_rate_bpm = $18, osa_severity = \
            $19, obstructive_sleep_apnoea = $20, central_sleep_apnoea = $21, \
            periodic_limb_movements = $22, nocturnal_hypoventilation = $23, \
            significant_desaturation = $24, normal_study = $25, findings_narrative = \
            $26, impression = $27, reporting_category = $28, recommended_follow_up = \
            $29, critical_result_communicated = $30, reported_to = $31, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($32::timestamptz IS NULL OR updated_at = $32) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.study_type)
        .bind(&self.study_adequacy)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(self.total_recording_time_hours)
        .bind(self.total_sleep_time_hours)
        .bind(self.apnoea_hypopnoea_index)
        .bind(self.oxygen_desaturation_index)
        .bind(self.minimum_spo2_percent)
        .bind(self.time_below_90_percent_spo2)
        .bind(self.mean_heart_rate_bpm)
        .bind(&self.osa_severity)
        .bind(self.obstructive_sleep_apnoea)
        .bind(self.central_sleep_apnoea)
        .bind(self.periodic_limb_movements)
        .bind(self.nocturnal_hypoventilation)
        .bind(self.significant_desaturation)
        .bind(self.normal_study)
        .bind(&self.findings_narrative)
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
    pub study_type: PatchValue<String>,
    #[serde(default)]
    pub study_adequacy: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub total_recording_time_hours: PatchNullable<f64>,
    #[serde(default)]
    pub total_sleep_time_hours: PatchNullable<f64>,
    #[serde(default)]
    pub apnoea_hypopnoea_index: PatchNullable<f64>,
    #[serde(default)]
    pub oxygen_desaturation_index: PatchNullable<f64>,
    #[serde(default)]
    pub minimum_spo2_percent: PatchNullable<f64>,
    #[serde(default)]
    pub time_below_90_percent_spo2: PatchNullable<f64>,
    #[serde(default)]
    pub mean_heart_rate_bpm: PatchNullable<i32>,
    #[serde(default)]
    pub osa_severity: PatchValue<String>,
    #[serde(default)]
    pub obstructive_sleep_apnoea: PatchValue<bool>,
    #[serde(default)]
    pub central_sleep_apnoea: PatchValue<bool>,
    #[serde(default)]
    pub periodic_limb_movements: PatchValue<bool>,
    #[serde(default)]
    pub nocturnal_hypoventilation: PatchValue<bool>,
    #[serde(default)]
    pub significant_desaturation: PatchValue<bool>,
    #[serde(default)]
    pub normal_study: PatchValue<bool>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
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
            study_type: self.study_type.apply(current.study_type),
            study_adequacy: self.study_adequacy.apply(current.study_adequacy),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            total_recording_time_hours: self.total_recording_time_hours.apply(current.total_recording_time_hours),
            total_sleep_time_hours: self.total_sleep_time_hours.apply(current.total_sleep_time_hours),
            apnoea_hypopnoea_index: self.apnoea_hypopnoea_index.apply(current.apnoea_hypopnoea_index),
            oxygen_desaturation_index: self.oxygen_desaturation_index.apply(current.oxygen_desaturation_index),
            minimum_spo2_percent: self.minimum_spo2_percent.apply(current.minimum_spo2_percent),
            time_below_90_percent_spo2: self.time_below_90_percent_spo2.apply(current.time_below_90_percent_spo2),
            mean_heart_rate_bpm: self.mean_heart_rate_bpm.apply(current.mean_heart_rate_bpm),
            osa_severity: self.osa_severity.apply(current.osa_severity),
            obstructive_sleep_apnoea: self.obstructive_sleep_apnoea.apply(current.obstructive_sleep_apnoea),
            central_sleep_apnoea: self.central_sleep_apnoea.apply(current.central_sleep_apnoea),
            periodic_limb_movements: self.periodic_limb_movements.apply(current.periodic_limb_movements),
            nocturnal_hypoventilation: self.nocturnal_hypoventilation.apply(current.nocturnal_hypoventilation),
            significant_desaturation: self.significant_desaturation.apply(current.significant_desaturation),
            normal_study: self.normal_study.apply(current.normal_study),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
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
        .prefix("api/sleep-study-test-result/sleep_study_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
