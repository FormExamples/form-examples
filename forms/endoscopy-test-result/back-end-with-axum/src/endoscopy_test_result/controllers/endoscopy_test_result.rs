#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::endoscopy_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub originating_request_reference: String,
    pub report_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub procedure: String,
    pub extent_reached: String,
    pub preparation_quality: String,
    pub sedation_used: bool,
    pub clinical_history: String,
    pub mass_or_malignancy: bool,
    pub active_bleeding: bool,
    pub varices_found: bool,
    pub stricture_found: bool,
    pub ulcer_found: bool,
    pub barretts_oesophagus: bool,
    pub polyps_found: bool,
    pub inflammation_found: bool,
    pub biopsy_taken: bool,
    pub complication: String,
    pub findings_narrative: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO endoscopy_test_results (status, originating_request_reference, report_status, performed_date, reported_date, procedure, extent_reached, preparation_quality, sedation_used, clinical_history, mass_or_malignancy, active_bleeding, varices_found, stricture_found, ulcer_found, barretts_oesophagus, polyps_found, inflammation_found, biopsy_taken, complication, findings_narrative, impression, reporting_category, recommended_follow_up, critical_result_communicated, reported_to, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.procedure)
        .bind(&self.extent_reached)
        .bind(&self.preparation_quality)
        .bind(self.sedation_used)
        .bind(&self.clinical_history)
        .bind(self.mass_or_malignancy)
        .bind(self.active_bleeding)
        .bind(self.varices_found)
        .bind(self.stricture_found)
        .bind(self.ulcer_found)
        .bind(self.barretts_oesophagus)
        .bind(self.polyps_found)
        .bind(self.inflammation_found)
        .bind(self.biopsy_taken)
        .bind(&self.complication)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE endoscopy_test_results SET status = $2, originating_request_reference = $3, report_status = $4, performed_date = $5, reported_date = $6, procedure = $7, extent_reached = $8, preparation_quality = $9, sedation_used = $10, clinical_history = $11, mass_or_malignancy = $12, active_bleeding = $13, varices_found = $14, stricture_found = $15, ulcer_found = $16, barretts_oesophagus = $17, polyps_found = $18, inflammation_found = $19, biopsy_taken = $20, complication = $21, findings_narrative = $22, impression = $23, reporting_category = $24, recommended_follow_up = $25, critical_result_communicated = $26, reported_to = $27, patient_id = $28, clinician_id = $29, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.procedure)
        .bind(&self.extent_reached)
        .bind(&self.preparation_quality)
        .bind(self.sedation_used)
        .bind(&self.clinical_history)
        .bind(self.mass_or_malignancy)
        .bind(self.active_bleeding)
        .bind(self.varices_found)
        .bind(self.stricture_found)
        .bind(self.ulcer_found)
        .bind(self.barretts_oesophagus)
        .bind(self.polyps_found)
        .bind(self.inflammation_found)
        .bind(self.biopsy_taken)
        .bind(&self.complication)
        .bind(&self.findings_narrative)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub originating_request_reference: PatchValue<String>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub procedure: PatchValue<String>,
    #[serde(default)]
    pub extent_reached: PatchValue<String>,
    #[serde(default)]
    pub preparation_quality: PatchValue<String>,
    #[serde(default)]
    pub sedation_used: PatchValue<bool>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub mass_or_malignancy: PatchValue<bool>,
    #[serde(default)]
    pub active_bleeding: PatchValue<bool>,
    #[serde(default)]
    pub varices_found: PatchValue<bool>,
    #[serde(default)]
    pub stricture_found: PatchValue<bool>,
    #[serde(default)]
    pub ulcer_found: PatchValue<bool>,
    #[serde(default)]
    pub barretts_oesophagus: PatchValue<bool>,
    #[serde(default)]
    pub polyps_found: PatchValue<bool>,
    #[serde(default)]
    pub inflammation_found: PatchValue<bool>,
    #[serde(default)]
    pub biopsy_taken: PatchValue<bool>,
    #[serde(default)]
    pub complication: PatchValue<String>,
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
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            originating_request_reference: self.originating_request_reference.apply(current.originating_request_reference),
            report_status: self.report_status.apply(current.report_status),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            procedure: self.procedure.apply(current.procedure),
            extent_reached: self.extent_reached.apply(current.extent_reached),
            preparation_quality: self.preparation_quality.apply(current.preparation_quality),
            sedation_used: self.sedation_used.apply(current.sedation_used),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            mass_or_malignancy: self.mass_or_malignancy.apply(current.mass_or_malignancy),
            active_bleeding: self.active_bleeding.apply(current.active_bleeding),
            varices_found: self.varices_found.apply(current.varices_found),
            stricture_found: self.stricture_found.apply(current.stricture_found),
            ulcer_found: self.ulcer_found.apply(current.ulcer_found),
            barretts_oesophagus: self.barretts_oesophagus.apply(current.barretts_oesophagus),
            polyps_found: self.polyps_found.apply(current.polyps_found),
            inflammation_found: self.inflammation_found.apply(current.inflammation_found),
            biopsy_taken: self.biopsy_taken.apply(current.biopsy_taken),
            complication: self.complication.apply(current.complication),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            impression: self.impression.apply(current.impression),
            reporting_category: self.reporting_category.apply(current.reporting_category),
            recommended_follow_up: self.recommended_follow_up.apply(current.recommended_follow_up),
            critical_result_communicated: self.critical_result_communicated.apply(current.critical_result_communicated),
            reported_to: self.reported_to.apply(current.reported_to),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/endoscopy-test-result/endoscopy_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
