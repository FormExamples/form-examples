#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::blood_test_results::Model;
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
    pub specimen_type: String,
    pub specimen_condition: String,
    pub clinical_history: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub haemoglobin_g_l: Option<f64>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub white_cell_count: Option<f64>,
    #[validate(range(min = -999999.0, max = 999999.0))]
    pub platelets: Option<f64>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub neutrophils: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub sodium_mmol_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub potassium_mmol_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub urea_mmol_l: Option<f64>,
    #[validate(range(min = -999999.0, max = 999999.0))]
    pub creatinine_umol_l: Option<f64>,
    #[validate(range(min = -99999.0, max = 99999.0))]
    pub egfr: Option<f64>,
    #[validate(range(min = -999999.0, max = 999999.0))]
    pub alt_u_l: Option<f64>,
    #[validate(range(min = -999999.0, max = 999999.0))]
    pub alkaline_phosphatase: Option<f64>,
    #[validate(range(min = -999999.0, max = 999999.0))]
    pub bilirubin_umol_l: Option<f64>,
    #[validate(range(min = -9999.0, max = 9999.0))]
    pub albumin_g_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub c_reactive_protein: Option<f64>,
    #[validate(range(min = -99999.0, max = 99999.0))]
    pub hba1c_mmol_mol: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub glucose_mmol_l: Option<f64>,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub tsh: Option<f64>,
    #[validate(range(min = -9999999.0, max = 9999999.0))]
    pub ferritin: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub inr: Option<f64>,
    pub overall_result_status: String,
    pub abnormal_results_present: bool,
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
            "INSERT INTO blood_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            specimen_type, specimen_condition, clinical_history, haemoglobin_g_l, \
            white_cell_count, platelets, neutrophils, sodium_mmol_l, potassium_mmol_l, \
            urea_mmol_l, creatinine_umol_l, egfr, alt_u_l, alkaline_phosphatase, \
            bilirubin_umol_l, albumin_g_l, c_reactive_protein, hba1c_mmol_mol, \
            glucose_mmol_l, tsh, ferritin, inr, overall_result_status, \
            abnormal_results_present, critical_value_present, critical_value_detail, \
            findings_narrative, comparison_with_previous, impression, \
            reporting_category, recommended_follow_up, critical_result_communicated, \
            reported_to) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, \
            $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_type)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(self.haemoglobin_g_l)
        .bind(self.white_cell_count)
        .bind(self.platelets)
        .bind(self.neutrophils)
        .bind(self.sodium_mmol_l)
        .bind(self.potassium_mmol_l)
        .bind(self.urea_mmol_l)
        .bind(self.creatinine_umol_l)
        .bind(self.egfr)
        .bind(self.alt_u_l)
        .bind(self.alkaline_phosphatase)
        .bind(self.bilirubin_umol_l)
        .bind(self.albumin_g_l)
        .bind(self.c_reactive_protein)
        .bind(self.hba1c_mmol_mol)
        .bind(self.glucose_mmol_l)
        .bind(self.tsh)
        .bind(self.ferritin)
        .bind(self.inr)
        .bind(&self.overall_result_status)
        .bind(self.abnormal_results_present)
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
            "UPDATE blood_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, specimen_type = $8, specimen_condition = $9, \
            clinical_history = $10, haemoglobin_g_l = $11, white_cell_count = $12, \
            platelets = $13, neutrophils = $14, sodium_mmol_l = $15, potassium_mmol_l = \
            $16, urea_mmol_l = $17, creatinine_umol_l = $18, egfr = $19, alt_u_l = $20, \
            alkaline_phosphatase = $21, bilirubin_umol_l = $22, albumin_g_l = $23, \
            c_reactive_protein = $24, hba1c_mmol_mol = $25, glucose_mmol_l = $26, tsh = \
            $27, ferritin = $28, inr = $29, overall_result_status = $30, \
            abnormal_results_present = $31, critical_value_present = $32, \
            critical_value_detail = $33, findings_narrative = $34, \
            comparison_with_previous = $35, impression = $36, reporting_category = $37, \
            recommended_follow_up = $38, critical_result_communicated = $39, reported_to \
            = $40, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($41::timestamptz IS NULL OR updated_at = $41) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_type)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(self.haemoglobin_g_l)
        .bind(self.white_cell_count)
        .bind(self.platelets)
        .bind(self.neutrophils)
        .bind(self.sodium_mmol_l)
        .bind(self.potassium_mmol_l)
        .bind(self.urea_mmol_l)
        .bind(self.creatinine_umol_l)
        .bind(self.egfr)
        .bind(self.alt_u_l)
        .bind(self.alkaline_phosphatase)
        .bind(self.bilirubin_umol_l)
        .bind(self.albumin_g_l)
        .bind(self.c_reactive_protein)
        .bind(self.hba1c_mmol_mol)
        .bind(self.glucose_mmol_l)
        .bind(self.tsh)
        .bind(self.ferritin)
        .bind(self.inr)
        .bind(&self.overall_result_status)
        .bind(self.abnormal_results_present)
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
    pub specimen_type: PatchValue<String>,
    #[serde(default)]
    pub specimen_condition: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub haemoglobin_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub white_cell_count: PatchNullable<f64>,
    #[serde(default)]
    pub platelets: PatchNullable<f64>,
    #[serde(default)]
    pub neutrophils: PatchNullable<f64>,
    #[serde(default)]
    pub sodium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub potassium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub urea_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine_umol_l: PatchNullable<f64>,
    #[serde(default)]
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub alt_u_l: PatchNullable<f64>,
    #[serde(default)]
    pub alkaline_phosphatase: PatchNullable<f64>,
    #[serde(default)]
    pub bilirubin_umol_l: PatchNullable<f64>,
    #[serde(default)]
    pub albumin_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub c_reactive_protein: PatchNullable<f64>,
    #[serde(default)]
    pub hba1c_mmol_mol: PatchNullable<f64>,
    #[serde(default)]
    pub glucose_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub tsh: PatchNullable<f64>,
    #[serde(default)]
    pub ferritin: PatchNullable<f64>,
    #[serde(default)]
    pub inr: PatchNullable<f64>,
    #[serde(default)]
    pub overall_result_status: PatchValue<String>,
    #[serde(default)]
    pub abnormal_results_present: PatchValue<bool>,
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
            specimen_type: self.specimen_type.apply(current.specimen_type),
            specimen_condition: self.specimen_condition.apply(current.specimen_condition),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            haemoglobin_g_l: self.haemoglobin_g_l.apply(current.haemoglobin_g_l),
            white_cell_count: self.white_cell_count.apply(current.white_cell_count),
            platelets: self.platelets.apply(current.platelets),
            neutrophils: self.neutrophils.apply(current.neutrophils),
            sodium_mmol_l: self.sodium_mmol_l.apply(current.sodium_mmol_l),
            potassium_mmol_l: self.potassium_mmol_l.apply(current.potassium_mmol_l),
            urea_mmol_l: self.urea_mmol_l.apply(current.urea_mmol_l),
            creatinine_umol_l: self.creatinine_umol_l.apply(current.creatinine_umol_l),
            egfr: self.egfr.apply(current.egfr),
            alt_u_l: self.alt_u_l.apply(current.alt_u_l),
            alkaline_phosphatase: self.alkaline_phosphatase.apply(current.alkaline_phosphatase),
            bilirubin_umol_l: self.bilirubin_umol_l.apply(current.bilirubin_umol_l),
            albumin_g_l: self.albumin_g_l.apply(current.albumin_g_l),
            c_reactive_protein: self.c_reactive_protein.apply(current.c_reactive_protein),
            hba1c_mmol_mol: self.hba1c_mmol_mol.apply(current.hba1c_mmol_mol),
            glucose_mmol_l: self.glucose_mmol_l.apply(current.glucose_mmol_l),
            tsh: self.tsh.apply(current.tsh),
            ferritin: self.ferritin.apply(current.ferritin),
            inr: self.inr.apply(current.inr),
            overall_result_status: self.overall_result_status.apply(current.overall_result_status),
            abnormal_results_present: self.abnormal_results_present.apply(current.abnormal_results_present),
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
        .prefix("api/blood-test-result/blood_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
