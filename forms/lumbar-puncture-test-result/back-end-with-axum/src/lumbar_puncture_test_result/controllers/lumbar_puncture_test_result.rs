#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lumbar_puncture_test_results::Model;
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
    pub clinical_history: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub opening_pressure_cmh2o: Option<f64>,
    pub csf_appearance: String,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub csf_white_cell_count: Option<f64>,
    #[validate(range(min = -999999999.9, max = 999999999.9))]
    pub csf_red_cell_count: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub csf_protein_g_l: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub csf_glucose_mmol_l: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub csf_serum_glucose_ratio: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub csf_lactate_mmol_l: Option<f64>,
    pub gram_stain_result: String,
    pub culture_result: String,
    pub pcr_result: String,
    pub oligoclonal_bands: String,
    pub xanthochromia: String,
    pub raised_protein: bool,
    pub pleocytosis: bool,
    pub low_glucose: bool,
    pub bacterial_meningitis_pattern: bool,
    pub viral_pattern: bool,
    pub subarachnoid_haemorrhage_suggested: bool,
    pub normal_csf: bool,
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
            "INSERT INTO lumbar_puncture_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            clinical_history, opening_pressure_cmh2o, csf_appearance, \
            csf_white_cell_count, csf_red_cell_count, csf_protein_g_l, \
            csf_glucose_mmol_l, csf_serum_glucose_ratio, csf_lactate_mmol_l, \
            gram_stain_result, culture_result, pcr_result, oligoclonal_bands, \
            xanthochromia, raised_protein, pleocytosis, low_glucose, \
            bacterial_meningitis_pattern, viral_pattern, \
            subarachnoid_haemorrhage_suggested, normal_csf, findings_narrative, \
            impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.clinical_history)
        .bind(self.opening_pressure_cmh2o)
        .bind(&self.csf_appearance)
        .bind(self.csf_white_cell_count)
        .bind(self.csf_red_cell_count)
        .bind(self.csf_protein_g_l)
        .bind(self.csf_glucose_mmol_l)
        .bind(self.csf_serum_glucose_ratio)
        .bind(self.csf_lactate_mmol_l)
        .bind(&self.gram_stain_result)
        .bind(&self.culture_result)
        .bind(&self.pcr_result)
        .bind(&self.oligoclonal_bands)
        .bind(&self.xanthochromia)
        .bind(self.raised_protein)
        .bind(self.pleocytosis)
        .bind(self.low_glucose)
        .bind(self.bacterial_meningitis_pattern)
        .bind(self.viral_pattern)
        .bind(self.subarachnoid_haemorrhage_suggested)
        .bind(self.normal_csf)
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
            "UPDATE lumbar_puncture_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, clinical_history = $8, opening_pressure_cmh2o = $9, \
            csf_appearance = $10, csf_white_cell_count = $11, csf_red_cell_count = $12, \
            csf_protein_g_l = $13, csf_glucose_mmol_l = $14, csf_serum_glucose_ratio = \
            $15, csf_lactate_mmol_l = $16, gram_stain_result = $17, culture_result = \
            $18, pcr_result = $19, oligoclonal_bands = $20, xanthochromia = $21, \
            raised_protein = $22, pleocytosis = $23, low_glucose = $24, \
            bacterial_meningitis_pattern = $25, viral_pattern = $26, \
            subarachnoid_haemorrhage_suggested = $27, normal_csf = $28, \
            findings_narrative = $29, impression = $30, reporting_category = $31, \
            recommended_follow_up = $32, critical_result_communicated = $33, reported_to \
            = $34, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($35::timestamptz IS NULL OR updated_at = $35) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.clinical_history)
        .bind(self.opening_pressure_cmh2o)
        .bind(&self.csf_appearance)
        .bind(self.csf_white_cell_count)
        .bind(self.csf_red_cell_count)
        .bind(self.csf_protein_g_l)
        .bind(self.csf_glucose_mmol_l)
        .bind(self.csf_serum_glucose_ratio)
        .bind(self.csf_lactate_mmol_l)
        .bind(&self.gram_stain_result)
        .bind(&self.culture_result)
        .bind(&self.pcr_result)
        .bind(&self.oligoclonal_bands)
        .bind(&self.xanthochromia)
        .bind(self.raised_protein)
        .bind(self.pleocytosis)
        .bind(self.low_glucose)
        .bind(self.bacterial_meningitis_pattern)
        .bind(self.viral_pattern)
        .bind(self.subarachnoid_haemorrhage_suggested)
        .bind(self.normal_csf)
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
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub opening_pressure_cmh2o: PatchNullable<f64>,
    #[serde(default)]
    pub csf_appearance: PatchValue<String>,
    #[serde(default)]
    pub csf_white_cell_count: PatchNullable<f64>,
    #[serde(default)]
    pub csf_red_cell_count: PatchNullable<f64>,
    #[serde(default)]
    pub csf_protein_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub csf_glucose_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub csf_serum_glucose_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub csf_lactate_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub gram_stain_result: PatchValue<String>,
    #[serde(default)]
    pub culture_result: PatchValue<String>,
    #[serde(default)]
    pub pcr_result: PatchValue<String>,
    #[serde(default)]
    pub oligoclonal_bands: PatchValue<String>,
    #[serde(default)]
    pub xanthochromia: PatchValue<String>,
    #[serde(default)]
    pub raised_protein: PatchValue<bool>,
    #[serde(default)]
    pub pleocytosis: PatchValue<bool>,
    #[serde(default)]
    pub low_glucose: PatchValue<bool>,
    #[serde(default)]
    pub bacterial_meningitis_pattern: PatchValue<bool>,
    #[serde(default)]
    pub viral_pattern: PatchValue<bool>,
    #[serde(default)]
    pub subarachnoid_haemorrhage_suggested: PatchValue<bool>,
    #[serde(default)]
    pub normal_csf: PatchValue<bool>,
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
            clinical_history: self.clinical_history.apply(current.clinical_history),
            opening_pressure_cmh2o: self.opening_pressure_cmh2o.apply(current.opening_pressure_cmh2o),
            csf_appearance: self.csf_appearance.apply(current.csf_appearance),
            csf_white_cell_count: self.csf_white_cell_count.apply(current.csf_white_cell_count),
            csf_red_cell_count: self.csf_red_cell_count.apply(current.csf_red_cell_count),
            csf_protein_g_l: self.csf_protein_g_l.apply(current.csf_protein_g_l),
            csf_glucose_mmol_l: self.csf_glucose_mmol_l.apply(current.csf_glucose_mmol_l),
            csf_serum_glucose_ratio: self.csf_serum_glucose_ratio.apply(current.csf_serum_glucose_ratio),
            csf_lactate_mmol_l: self.csf_lactate_mmol_l.apply(current.csf_lactate_mmol_l),
            gram_stain_result: self.gram_stain_result.apply(current.gram_stain_result),
            culture_result: self.culture_result.apply(current.culture_result),
            pcr_result: self.pcr_result.apply(current.pcr_result),
            oligoclonal_bands: self.oligoclonal_bands.apply(current.oligoclonal_bands),
            xanthochromia: self.xanthochromia.apply(current.xanthochromia),
            raised_protein: self.raised_protein.apply(current.raised_protein),
            pleocytosis: self.pleocytosis.apply(current.pleocytosis),
            low_glucose: self.low_glucose.apply(current.low_glucose),
            bacterial_meningitis_pattern: self.bacterial_meningitis_pattern.apply(current.bacterial_meningitis_pattern),
            viral_pattern: self.viral_pattern.apply(current.viral_pattern),
            subarachnoid_haemorrhage_suggested: self.subarachnoid_haemorrhage_suggested.apply(current.subarachnoid_haemorrhage_suggested),
            normal_csf: self.normal_csf.apply(current.normal_csf),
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
        .prefix("api/lumbar-puncture-test-result/lumbar_puncture_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
