#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::coagulation_test_results::Model;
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
    pub specimen_condition: String,
    pub clinical_history: String,
    pub on_anticoagulant: bool,
    pub anticoagulant_agent: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub prothrombin_time_seconds: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub inr: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub activated_partial_thromboplastin_time_seconds: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub aptt_ratio: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub fibrinogen_g_l: Option<f64>,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub d_dimer: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub thrombin_time_seconds: Option<f64>,
    pub factor_assays: String,
    pub overall_result_status: String,
    pub critical_value_present: bool,
    pub critical_value_detail: String,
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
            "INSERT INTO coagulation_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            specimen_condition, clinical_history, on_anticoagulant, anticoagulant_agent, \
            prothrombin_time_seconds, inr, \
            activated_partial_thromboplastin_time_seconds, aptt_ratio, fibrinogen_g_l, \
            d_dimer, thrombin_time_seconds, factor_assays, overall_result_status, \
            critical_value_present, critical_value_detail, findings_narrative, \
            comparison_with_previous, impression, reporting_category, \
            recommended_follow_up, critical_result_communicated, reported_to) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(self.on_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.prothrombin_time_seconds)
        .bind(self.inr)
        .bind(self.activated_partial_thromboplastin_time_seconds)
        .bind(self.aptt_ratio)
        .bind(self.fibrinogen_g_l)
        .bind(self.d_dimer)
        .bind(self.thrombin_time_seconds)
        .bind(&self.factor_assays)
        .bind(&self.overall_result_status)
        .bind(self.critical_value_present)
        .bind(&self.critical_value_detail)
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
            "UPDATE coagulation_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, specimen_condition = $8, clinical_history = $9, \
            on_anticoagulant = $10, anticoagulant_agent = $11, prothrombin_time_seconds \
            = $12, inr = $13, activated_partial_thromboplastin_time_seconds = $14, \
            aptt_ratio = $15, fibrinogen_g_l = $16, d_dimer = $17, thrombin_time_seconds \
            = $18, factor_assays = $19, overall_result_status = $20, \
            critical_value_present = $21, critical_value_detail = $22, \
            findings_narrative = $23, comparison_with_previous = $24, impression = $25, \
            reporting_category = $26, recommended_follow_up = $27, \
            critical_result_communicated = $28, reported_to = $29, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(self.on_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.prothrombin_time_seconds)
        .bind(self.inr)
        .bind(self.activated_partial_thromboplastin_time_seconds)
        .bind(self.aptt_ratio)
        .bind(self.fibrinogen_g_l)
        .bind(self.d_dimer)
        .bind(self.thrombin_time_seconds)
        .bind(&self.factor_assays)
        .bind(&self.overall_result_status)
        .bind(self.critical_value_present)
        .bind(&self.critical_value_detail)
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
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub specimen_condition: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub on_anticoagulant: PatchValue<bool>,
    #[serde(default)]
    pub anticoagulant_agent: PatchValue<String>,
    #[serde(default)]
    pub prothrombin_time_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub inr: PatchNullable<f64>,
    #[serde(default)]
    pub activated_partial_thromboplastin_time_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub aptt_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub fibrinogen_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub d_dimer: PatchNullable<f64>,
    #[serde(default)]
    pub thrombin_time_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub factor_assays: PatchValue<String>,
    #[serde(default)]
    pub overall_result_status: PatchValue<String>,
    #[serde(default)]
    pub critical_value_present: PatchValue<bool>,
    #[serde(default)]
    pub critical_value_detail: PatchValue<String>,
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
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            specimen_condition: self.specimen_condition.apply(current.specimen_condition),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            on_anticoagulant: self.on_anticoagulant.apply(current.on_anticoagulant),
            anticoagulant_agent: self.anticoagulant_agent.apply(current.anticoagulant_agent),
            prothrombin_time_seconds: self.prothrombin_time_seconds.apply(current.prothrombin_time_seconds),
            inr: self.inr.apply(current.inr),
            activated_partial_thromboplastin_time_seconds: self.activated_partial_thromboplastin_time_seconds.apply(current.activated_partial_thromboplastin_time_seconds),
            aptt_ratio: self.aptt_ratio.apply(current.aptt_ratio),
            fibrinogen_g_l: self.fibrinogen_g_l.apply(current.fibrinogen_g_l),
            d_dimer: self.d_dimer.apply(current.d_dimer),
            thrombin_time_seconds: self.thrombin_time_seconds.apply(current.thrombin_time_seconds),
            factor_assays: self.factor_assays.apply(current.factor_assays),
            overall_result_status: self.overall_result_status.apply(current.overall_result_status),
            critical_value_present: self.critical_value_present.apply(current.critical_value_present),
            critical_value_detail: self.critical_value_detail.apply(current.critical_value_detail),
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
        .prefix("api/coagulation-test-result/coagulation_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
