#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pulmonary_function_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub test_type: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub report_status: String,
    pub test_quality: String,
    pub clinical_history: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub fev1_litres: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub fev1_percent_predicted: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub fvc_litres: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub fvc_percent_predicted: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub fev1_fvc_ratio: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub peak_expiratory_flow: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub dlco_percent_predicted: Option<f64>,
    pub ventilatory_pattern: String,
    pub severity: String,
    pub bronchodilator_reversibility: String,
    pub airflow_obstruction: bool,
    pub restriction: bool,
    pub reduced_gas_transfer: bool,
    pub significant_reversibility: bool,
    pub normal_spirometry: bool,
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
            "INSERT INTO pulmonary_function_test_results (patient_id, clinician_id, \
            originating_request_reference, test_type, performed_date, reported_date, \
            report_status, test_quality, clinical_history, fev1_litres, \
            fev1_percent_predicted, fvc_litres, fvc_percent_predicted, fev1_fvc_ratio, \
            peak_expiratory_flow, dlco_percent_predicted, ventilatory_pattern, severity, \
            bronchodilator_reversibility, airflow_obstruction, restriction, \
            reduced_gas_transfer, significant_reversibility, normal_spirometry, \
            findings_narrative, comparison_with_previous, impression, \
            reporting_category, recommended_follow_up, critical_result_communicated, \
            reported_to) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, \
            $29, $30, $31) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.test_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.report_status)
        .bind(&self.test_quality)
        .bind(&self.clinical_history)
        .bind(self.fev1_litres)
        .bind(self.fev1_percent_predicted)
        .bind(self.fvc_litres)
        .bind(self.fvc_percent_predicted)
        .bind(self.fev1_fvc_ratio)
        .bind(self.peak_expiratory_flow)
        .bind(self.dlco_percent_predicted)
        .bind(&self.ventilatory_pattern)
        .bind(&self.severity)
        .bind(&self.bronchodilator_reversibility)
        .bind(self.airflow_obstruction)
        .bind(self.restriction)
        .bind(self.reduced_gas_transfer)
        .bind(self.significant_reversibility)
        .bind(self.normal_spirometry)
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
            "UPDATE pulmonary_function_test_results SET patient_id = $2, clinician_id = \
            $3, originating_request_reference = $4, test_type = $5, performed_date = $6, \
            reported_date = $7, report_status = $8, test_quality = $9, clinical_history \
            = $10, fev1_litres = $11, fev1_percent_predicted = $12, fvc_litres = $13, \
            fvc_percent_predicted = $14, fev1_fvc_ratio = $15, peak_expiratory_flow = \
            $16, dlco_percent_predicted = $17, ventilatory_pattern = $18, severity = \
            $19, bronchodilator_reversibility = $20, airflow_obstruction = $21, \
            restriction = $22, reduced_gas_transfer = $23, significant_reversibility = \
            $24, normal_spirometry = $25, findings_narrative = $26, \
            comparison_with_previous = $27, impression = $28, reporting_category = $29, \
            recommended_follow_up = $30, critical_result_communicated = $31, reported_to \
            = $32, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.test_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.report_status)
        .bind(&self.test_quality)
        .bind(&self.clinical_history)
        .bind(self.fev1_litres)
        .bind(self.fev1_percent_predicted)
        .bind(self.fvc_litres)
        .bind(self.fvc_percent_predicted)
        .bind(self.fev1_fvc_ratio)
        .bind(self.peak_expiratory_flow)
        .bind(self.dlco_percent_predicted)
        .bind(&self.ventilatory_pattern)
        .bind(&self.severity)
        .bind(&self.bronchodilator_reversibility)
        .bind(self.airflow_obstruction)
        .bind(self.restriction)
        .bind(self.reduced_gas_transfer)
        .bind(self.significant_reversibility)
        .bind(self.normal_spirometry)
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
    pub test_type: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub test_quality: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub fev1_litres: PatchNullable<f64>,
    #[serde(default)]
    pub fev1_percent_predicted: PatchNullable<f64>,
    #[serde(default)]
    pub fvc_litres: PatchNullable<f64>,
    #[serde(default)]
    pub fvc_percent_predicted: PatchNullable<f64>,
    #[serde(default)]
    pub fev1_fvc_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub peak_expiratory_flow: PatchNullable<f64>,
    #[serde(default)]
    pub dlco_percent_predicted: PatchNullable<f64>,
    #[serde(default)]
    pub ventilatory_pattern: PatchValue<String>,
    #[serde(default)]
    pub severity: PatchValue<String>,
    #[serde(default)]
    pub bronchodilator_reversibility: PatchValue<String>,
    #[serde(default)]
    pub airflow_obstruction: PatchValue<bool>,
    #[serde(default)]
    pub restriction: PatchValue<bool>,
    #[serde(default)]
    pub reduced_gas_transfer: PatchValue<bool>,
    #[serde(default)]
    pub significant_reversibility: PatchValue<bool>,
    #[serde(default)]
    pub normal_spirometry: PatchValue<bool>,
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
            test_type: self.test_type.apply(current.test_type),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            report_status: self.report_status.apply(current.report_status),
            test_quality: self.test_quality.apply(current.test_quality),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            fev1_litres: self.fev1_litres.apply(current.fev1_litres),
            fev1_percent_predicted: self.fev1_percent_predicted.apply(current.fev1_percent_predicted),
            fvc_litres: self.fvc_litres.apply(current.fvc_litres),
            fvc_percent_predicted: self.fvc_percent_predicted.apply(current.fvc_percent_predicted),
            fev1_fvc_ratio: self.fev1_fvc_ratio.apply(current.fev1_fvc_ratio),
            peak_expiratory_flow: self.peak_expiratory_flow.apply(current.peak_expiratory_flow),
            dlco_percent_predicted: self.dlco_percent_predicted.apply(current.dlco_percent_predicted),
            ventilatory_pattern: self.ventilatory_pattern.apply(current.ventilatory_pattern),
            severity: self.severity.apply(current.severity),
            bronchodilator_reversibility: self.bronchodilator_reversibility.apply(current.bronchodilator_reversibility),
            airflow_obstruction: self.airflow_obstruction.apply(current.airflow_obstruction),
            restriction: self.restriction.apply(current.restriction),
            reduced_gas_transfer: self.reduced_gas_transfer.apply(current.reduced_gas_transfer),
            significant_reversibility: self.significant_reversibility.apply(current.significant_reversibility),
            normal_spirometry: self.normal_spirometry.apply(current.normal_spirometry),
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
        .prefix("api/pulmonary-function-test-result/pulmonary_function_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
