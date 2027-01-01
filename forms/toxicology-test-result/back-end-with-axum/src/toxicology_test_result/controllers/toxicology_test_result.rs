#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::toxicology_test_results::Model;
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
    pub suspected_agent: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub time_since_ingestion_hours: Option<f64>,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub paracetamol_level_mg_l: Option<f64>,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub salicylate_level_mg_l: Option<f64>,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub ethanol_level: Option<f64>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub lithium_level_mmol_l: Option<f64>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub digoxin_level: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub carboxyhaemoglobin_percent: Option<f64>,
    pub drugs_of_abuse_screen: String,
    pub specific_drug_level: String,
    pub paracetamol_nomogram: String,
    pub overall_result_status: String,
    pub toxic_level_present: bool,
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
            "INSERT INTO toxicology_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            specimen_condition, clinical_history, suspected_agent, \
            time_since_ingestion_hours, paracetamol_level_mg_l, salicylate_level_mg_l, \
            ethanol_level, lithium_level_mmol_l, digoxin_level, \
            carboxyhaemoglobin_percent, drugs_of_abuse_screen, specific_drug_level, \
            paracetamol_nomogram, overall_result_status, toxic_level_present, \
            findings_narrative, impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.specimen_condition)
        .bind(&self.clinical_history)
        .bind(&self.suspected_agent)
        .bind(self.time_since_ingestion_hours)
        .bind(self.paracetamol_level_mg_l)
        .bind(self.salicylate_level_mg_l)
        .bind(self.ethanol_level)
        .bind(self.lithium_level_mmol_l)
        .bind(self.digoxin_level)
        .bind(self.carboxyhaemoglobin_percent)
        .bind(&self.drugs_of_abuse_screen)
        .bind(&self.specific_drug_level)
        .bind(&self.paracetamol_nomogram)
        .bind(&self.overall_result_status)
        .bind(self.toxic_level_present)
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
            "UPDATE toxicology_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, specimen_condition = $8, clinical_history = $9, \
            suspected_agent = $10, time_since_ingestion_hours = $11, \
            paracetamol_level_mg_l = $12, salicylate_level_mg_l = $13, ethanol_level = \
            $14, lithium_level_mmol_l = $15, digoxin_level = $16, \
            carboxyhaemoglobin_percent = $17, drugs_of_abuse_screen = $18, \
            specific_drug_level = $19, paracetamol_nomogram = $20, overall_result_status \
            = $21, toxic_level_present = $22, findings_narrative = $23, impression = \
            $24, reporting_category = $25, recommended_follow_up = $26, \
            critical_result_communicated = $27, reported_to = $28, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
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
        .bind(&self.suspected_agent)
        .bind(self.time_since_ingestion_hours)
        .bind(self.paracetamol_level_mg_l)
        .bind(self.salicylate_level_mg_l)
        .bind(self.ethanol_level)
        .bind(self.lithium_level_mmol_l)
        .bind(self.digoxin_level)
        .bind(self.carboxyhaemoglobin_percent)
        .bind(&self.drugs_of_abuse_screen)
        .bind(&self.specific_drug_level)
        .bind(&self.paracetamol_nomogram)
        .bind(&self.overall_result_status)
        .bind(self.toxic_level_present)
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
    pub specimen_condition: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub suspected_agent: PatchValue<String>,
    #[serde(default)]
    pub time_since_ingestion_hours: PatchNullable<f64>,
    #[serde(default)]
    pub paracetamol_level_mg_l: PatchNullable<f64>,
    #[serde(default)]
    pub salicylate_level_mg_l: PatchNullable<f64>,
    #[serde(default)]
    pub ethanol_level: PatchNullable<f64>,
    #[serde(default)]
    pub lithium_level_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub digoxin_level: PatchNullable<f64>,
    #[serde(default)]
    pub carboxyhaemoglobin_percent: PatchNullable<f64>,
    #[serde(default)]
    pub drugs_of_abuse_screen: PatchValue<String>,
    #[serde(default)]
    pub specific_drug_level: PatchValue<String>,
    #[serde(default)]
    pub paracetamol_nomogram: PatchValue<String>,
    #[serde(default)]
    pub overall_result_status: PatchValue<String>,
    #[serde(default)]
    pub toxic_level_present: PatchValue<bool>,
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
            specimen_condition: self.specimen_condition.apply(current.specimen_condition),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            suspected_agent: self.suspected_agent.apply(current.suspected_agent),
            time_since_ingestion_hours: self.time_since_ingestion_hours.apply(current.time_since_ingestion_hours),
            paracetamol_level_mg_l: self.paracetamol_level_mg_l.apply(current.paracetamol_level_mg_l),
            salicylate_level_mg_l: self.salicylate_level_mg_l.apply(current.salicylate_level_mg_l),
            ethanol_level: self.ethanol_level.apply(current.ethanol_level),
            lithium_level_mmol_l: self.lithium_level_mmol_l.apply(current.lithium_level_mmol_l),
            digoxin_level: self.digoxin_level.apply(current.digoxin_level),
            carboxyhaemoglobin_percent: self.carboxyhaemoglobin_percent.apply(current.carboxyhaemoglobin_percent),
            drugs_of_abuse_screen: self.drugs_of_abuse_screen.apply(current.drugs_of_abuse_screen),
            specific_drug_level: self.specific_drug_level.apply(current.specific_drug_level),
            paracetamol_nomogram: self.paracetamol_nomogram.apply(current.paracetamol_nomogram),
            overall_result_status: self.overall_result_status.apply(current.overall_result_status),
            toxic_level_present: self.toxic_level_present.apply(current.toxic_level_present),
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
        .prefix("api/toxicology-test-result/toxicology_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
