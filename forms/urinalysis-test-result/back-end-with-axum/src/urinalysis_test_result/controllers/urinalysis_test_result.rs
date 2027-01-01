#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::urinalysis_test_results::Model;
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
    pub leucocytes: String,
    pub nitrites: String,
    pub protein: String,
    pub blood: String,
    pub glucose: String,
    pub ketones: String,
    pub bilirubin: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub ph: Option<f64>,
    #[validate(range(min = -9.999, max = 9.999))]
    pub specific_gravity: Option<f64>,
    pub red_cell_count: String,
    pub white_cell_count: String,
    pub epithelial_cells: String,
    pub casts: String,
    pub organisms_seen: bool,
    pub crystals: String,
    pub culture_result: String,
    pub organism_isolated: String,
    pub colony_count_cfu_ml: String,
    pub antibiotic_sensitivities: String,
    pub overall_result_status: String,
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
            "INSERT INTO urinalysis_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            specimen_type, specimen_condition, clinical_history, leucocytes, nitrites, \
            protein, blood, glucose, ketones, bilirubin, ph, specific_gravity, \
            red_cell_count, white_cell_count, epithelial_cells, casts, organisms_seen, \
            crystals, culture_result, organism_isolated, colony_count_cfu_ml, \
            antibiotic_sensitivities, overall_result_status, findings_narrative, \
            impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35) RETURNING *",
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
        .bind(&self.leucocytes)
        .bind(&self.nitrites)
        .bind(&self.protein)
        .bind(&self.blood)
        .bind(&self.glucose)
        .bind(&self.ketones)
        .bind(&self.bilirubin)
        .bind(self.ph)
        .bind(self.specific_gravity)
        .bind(&self.red_cell_count)
        .bind(&self.white_cell_count)
        .bind(&self.epithelial_cells)
        .bind(&self.casts)
        .bind(self.organisms_seen)
        .bind(&self.crystals)
        .bind(&self.culture_result)
        .bind(&self.organism_isolated)
        .bind(&self.colony_count_cfu_ml)
        .bind(&self.antibiotic_sensitivities)
        .bind(&self.overall_result_status)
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
            "UPDATE urinalysis_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, specimen_type = $8, specimen_condition = $9, \
            clinical_history = $10, leucocytes = $11, nitrites = $12, protein = $13, \
            blood = $14, glucose = $15, ketones = $16, bilirubin = $17, ph = $18, \
            specific_gravity = $19, red_cell_count = $20, white_cell_count = $21, \
            epithelial_cells = $22, casts = $23, organisms_seen = $24, crystals = $25, \
            culture_result = $26, organism_isolated = $27, colony_count_cfu_ml = $28, \
            antibiotic_sensitivities = $29, overall_result_status = $30, \
            findings_narrative = $31, impression = $32, reporting_category = $33, \
            recommended_follow_up = $34, critical_result_communicated = $35, reported_to \
            = $36, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($37::timestamptz IS NULL OR updated_at = $37) RETURNING *",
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
        .bind(&self.leucocytes)
        .bind(&self.nitrites)
        .bind(&self.protein)
        .bind(&self.blood)
        .bind(&self.glucose)
        .bind(&self.ketones)
        .bind(&self.bilirubin)
        .bind(self.ph)
        .bind(self.specific_gravity)
        .bind(&self.red_cell_count)
        .bind(&self.white_cell_count)
        .bind(&self.epithelial_cells)
        .bind(&self.casts)
        .bind(self.organisms_seen)
        .bind(&self.crystals)
        .bind(&self.culture_result)
        .bind(&self.organism_isolated)
        .bind(&self.colony_count_cfu_ml)
        .bind(&self.antibiotic_sensitivities)
        .bind(&self.overall_result_status)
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
    pub specimen_type: PatchValue<String>,
    #[serde(default)]
    pub specimen_condition: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub leucocytes: PatchValue<String>,
    #[serde(default)]
    pub nitrites: PatchValue<String>,
    #[serde(default)]
    pub protein: PatchValue<String>,
    #[serde(default)]
    pub blood: PatchValue<String>,
    #[serde(default)]
    pub glucose: PatchValue<String>,
    #[serde(default)]
    pub ketones: PatchValue<String>,
    #[serde(default)]
    pub bilirubin: PatchValue<String>,
    #[serde(default)]
    pub ph: PatchNullable<f64>,
    #[serde(default)]
    pub specific_gravity: PatchNullable<f64>,
    #[serde(default)]
    pub red_cell_count: PatchValue<String>,
    #[serde(default)]
    pub white_cell_count: PatchValue<String>,
    #[serde(default)]
    pub epithelial_cells: PatchValue<String>,
    #[serde(default)]
    pub casts: PatchValue<String>,
    #[serde(default)]
    pub organisms_seen: PatchValue<bool>,
    #[serde(default)]
    pub crystals: PatchValue<String>,
    #[serde(default)]
    pub culture_result: PatchValue<String>,
    #[serde(default)]
    pub organism_isolated: PatchValue<String>,
    #[serde(default)]
    pub colony_count_cfu_ml: PatchValue<String>,
    #[serde(default)]
    pub antibiotic_sensitivities: PatchValue<String>,
    #[serde(default)]
    pub overall_result_status: PatchValue<String>,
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
            specimen_type: self.specimen_type.apply(current.specimen_type),
            specimen_condition: self.specimen_condition.apply(current.specimen_condition),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            leucocytes: self.leucocytes.apply(current.leucocytes),
            nitrites: self.nitrites.apply(current.nitrites),
            protein: self.protein.apply(current.protein),
            blood: self.blood.apply(current.blood),
            glucose: self.glucose.apply(current.glucose),
            ketones: self.ketones.apply(current.ketones),
            bilirubin: self.bilirubin.apply(current.bilirubin),
            ph: self.ph.apply(current.ph),
            specific_gravity: self.specific_gravity.apply(current.specific_gravity),
            red_cell_count: self.red_cell_count.apply(current.red_cell_count),
            white_cell_count: self.white_cell_count.apply(current.white_cell_count),
            epithelial_cells: self.epithelial_cells.apply(current.epithelial_cells),
            casts: self.casts.apply(current.casts),
            organisms_seen: self.organisms_seen.apply(current.organisms_seen),
            crystals: self.crystals.apply(current.crystals),
            culture_result: self.culture_result.apply(current.culture_result),
            organism_isolated: self.organism_isolated.apply(current.organism_isolated),
            colony_count_cfu_ml: self.colony_count_cfu_ml.apply(current.colony_count_cfu_ml),
            antibiotic_sensitivities: self.antibiotic_sensitivities.apply(current.antibiotic_sensitivities),
            overall_result_status: self.overall_result_status.apply(current.overall_result_status),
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
        .prefix("api/urinalysis-test-result/urinalysis_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
