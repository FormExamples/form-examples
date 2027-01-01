#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pet_scan_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub scan_type: String,
    pub report_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub clinical_history: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub blood_glucose_mmol_l: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub injected_activity_mbq: Option<f64>,
    pub examination_adequacy: String,
    pub findings_narrative: String,
    pub hypermetabolic_lesion: bool,
    pub nodal_uptake: bool,
    pub distant_metastasis: bool,
    pub no_abnormal_uptake: bool,
    pub physiological_uptake_only: bool,
    pub incidental_finding: bool,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub suv_max: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub largest_lesion_size_mm: Option<f64>,
    pub comparison_with_previous: String,
    pub treatment_response: String,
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
            "INSERT INTO pet_scan_test_results (patient_id, clinician_id, \
            originating_request_reference, scan_type, report_status, performed_date, \
            reported_date, clinical_history, blood_glucose_mmol_l, \
            injected_activity_mbq, examination_adequacy, findings_narrative, \
            hypermetabolic_lesion, nodal_uptake, distant_metastasis, no_abnormal_uptake, \
            physiological_uptake_only, incidental_finding, suv_max, \
            largest_lesion_size_mm, comparison_with_previous, treatment_response, \
            impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.scan_type)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.clinical_history)
        .bind(self.blood_glucose_mmol_l)
        .bind(self.injected_activity_mbq)
        .bind(&self.examination_adequacy)
        .bind(&self.findings_narrative)
        .bind(self.hypermetabolic_lesion)
        .bind(self.nodal_uptake)
        .bind(self.distant_metastasis)
        .bind(self.no_abnormal_uptake)
        .bind(self.physiological_uptake_only)
        .bind(self.incidental_finding)
        .bind(self.suv_max)
        .bind(self.largest_lesion_size_mm)
        .bind(&self.comparison_with_previous)
        .bind(&self.treatment_response)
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
            "UPDATE pet_scan_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, scan_type = $5, report_status = $6, \
            performed_date = $7, reported_date = $8, clinical_history = $9, \
            blood_glucose_mmol_l = $10, injected_activity_mbq = $11, \
            examination_adequacy = $12, findings_narrative = $13, hypermetabolic_lesion \
            = $14, nodal_uptake = $15, distant_metastasis = $16, no_abnormal_uptake = \
            $17, physiological_uptake_only = $18, incidental_finding = $19, suv_max = \
            $20, largest_lesion_size_mm = $21, comparison_with_previous = $22, \
            treatment_response = $23, impression = $24, reporting_category = $25, \
            recommended_follow_up = $26, critical_result_communicated = $27, reported_to \
            = $28, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.scan_type)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.clinical_history)
        .bind(self.blood_glucose_mmol_l)
        .bind(self.injected_activity_mbq)
        .bind(&self.examination_adequacy)
        .bind(&self.findings_narrative)
        .bind(self.hypermetabolic_lesion)
        .bind(self.nodal_uptake)
        .bind(self.distant_metastasis)
        .bind(self.no_abnormal_uptake)
        .bind(self.physiological_uptake_only)
        .bind(self.incidental_finding)
        .bind(self.suv_max)
        .bind(self.largest_lesion_size_mm)
        .bind(&self.comparison_with_previous)
        .bind(&self.treatment_response)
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
    pub scan_type: PatchValue<String>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub blood_glucose_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub injected_activity_mbq: PatchNullable<f64>,
    #[serde(default)]
    pub examination_adequacy: PatchValue<String>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub hypermetabolic_lesion: PatchValue<bool>,
    #[serde(default)]
    pub nodal_uptake: PatchValue<bool>,
    #[serde(default)]
    pub distant_metastasis: PatchValue<bool>,
    #[serde(default)]
    pub no_abnormal_uptake: PatchValue<bool>,
    #[serde(default)]
    pub physiological_uptake_only: PatchValue<bool>,
    #[serde(default)]
    pub incidental_finding: PatchValue<bool>,
    #[serde(default)]
    pub suv_max: PatchNullable<f64>,
    #[serde(default)]
    pub largest_lesion_size_mm: PatchNullable<f64>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub treatment_response: PatchValue<String>,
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
            scan_type: self.scan_type.apply(current.scan_type),
            report_status: self.report_status.apply(current.report_status),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            blood_glucose_mmol_l: self.blood_glucose_mmol_l.apply(current.blood_glucose_mmol_l),
            injected_activity_mbq: self.injected_activity_mbq.apply(current.injected_activity_mbq),
            examination_adequacy: self.examination_adequacy.apply(current.examination_adequacy),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            hypermetabolic_lesion: self.hypermetabolic_lesion.apply(current.hypermetabolic_lesion),
            nodal_uptake: self.nodal_uptake.apply(current.nodal_uptake),
            distant_metastasis: self.distant_metastasis.apply(current.distant_metastasis),
            no_abnormal_uptake: self.no_abnormal_uptake.apply(current.no_abnormal_uptake),
            physiological_uptake_only: self.physiological_uptake_only.apply(current.physiological_uptake_only),
            incidental_finding: self.incidental_finding.apply(current.incidental_finding),
            suv_max: self.suv_max.apply(current.suv_max),
            largest_lesion_size_mm: self.largest_lesion_size_mm.apply(current.largest_lesion_size_mm),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            treatment_response: self.treatment_response.apply(current.treatment_response),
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
        .prefix("api/pet-scan-test-result/pet_scan_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
