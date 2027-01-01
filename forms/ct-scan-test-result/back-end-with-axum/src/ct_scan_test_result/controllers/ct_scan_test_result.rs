#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::ct_scan_test_results::Model;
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
    pub body_region: String,
    pub contrast_used: String,
    pub technique: String,
    pub examination_adequacy: String,
    pub clinical_history: String,
    pub comparison_with_previous: String,
    pub findings_narrative: String,
    pub acute_finding: bool,
    pub mass_or_lesion: bool,
    pub haemorrhage: bool,
    pub infarct: bool,
    pub fracture: bool,
    pub infection_inflammation: bool,
    pub obstruction: bool,
    pub incidental_finding: bool,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub largest_lesion_size_mm: Option<f64>,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub radiation_dose_dlp: Option<f64>,
    pub impression: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO ct_scan_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            body_region, contrast_used, technique, examination_adequacy, \
            clinical_history, comparison_with_previous, findings_narrative, \
            acute_finding, mass_or_lesion, haemorrhage, infarct, fracture, \
            infection_inflammation, obstruction, incidental_finding, \
            largest_lesion_size_mm, radiation_dose_dlp, impression, \
            recommended_follow_up, critical_result_communicated, reported_to) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.body_region)
        .bind(&self.contrast_used)
        .bind(&self.technique)
        .bind(&self.examination_adequacy)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(&self.findings_narrative)
        .bind(self.acute_finding)
        .bind(self.mass_or_lesion)
        .bind(self.haemorrhage)
        .bind(self.infarct)
        .bind(self.fracture)
        .bind(self.infection_inflammation)
        .bind(self.obstruction)
        .bind(self.incidental_finding)
        .bind(self.largest_lesion_size_mm)
        .bind(self.radiation_dose_dlp)
        .bind(&self.impression)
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
            "UPDATE ct_scan_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, body_region = $8, contrast_used = $9, technique = $10, \
            examination_adequacy = $11, clinical_history = $12, comparison_with_previous \
            = $13, findings_narrative = $14, acute_finding = $15, mass_or_lesion = $16, \
            haemorrhage = $17, infarct = $18, fracture = $19, infection_inflammation = \
            $20, obstruction = $21, incidental_finding = $22, largest_lesion_size_mm = \
            $23, radiation_dose_dlp = $24, impression = $25, recommended_follow_up = \
            $26, critical_result_communicated = $27, reported_to = $28, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.body_region)
        .bind(&self.contrast_used)
        .bind(&self.technique)
        .bind(&self.examination_adequacy)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(&self.findings_narrative)
        .bind(self.acute_finding)
        .bind(self.mass_or_lesion)
        .bind(self.haemorrhage)
        .bind(self.infarct)
        .bind(self.fracture)
        .bind(self.infection_inflammation)
        .bind(self.obstruction)
        .bind(self.incidental_finding)
        .bind(self.largest_lesion_size_mm)
        .bind(self.radiation_dose_dlp)
        .bind(&self.impression)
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
    pub body_region: PatchValue<String>,
    #[serde(default)]
    pub contrast_used: PatchValue<String>,
    #[serde(default)]
    pub technique: PatchValue<String>,
    #[serde(default)]
    pub examination_adequacy: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub acute_finding: PatchValue<bool>,
    #[serde(default)]
    pub mass_or_lesion: PatchValue<bool>,
    #[serde(default)]
    pub haemorrhage: PatchValue<bool>,
    #[serde(default)]
    pub infarct: PatchValue<bool>,
    #[serde(default)]
    pub fracture: PatchValue<bool>,
    #[serde(default)]
    pub infection_inflammation: PatchValue<bool>,
    #[serde(default)]
    pub obstruction: PatchValue<bool>,
    #[serde(default)]
    pub incidental_finding: PatchValue<bool>,
    #[serde(default)]
    pub largest_lesion_size_mm: PatchNullable<f64>,
    #[serde(default)]
    pub radiation_dose_dlp: PatchNullable<f64>,
    #[serde(default)]
    pub impression: PatchValue<String>,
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
            body_region: self.body_region.apply(current.body_region),
            contrast_used: self.contrast_used.apply(current.contrast_used),
            technique: self.technique.apply(current.technique),
            examination_adequacy: self.examination_adequacy.apply(current.examination_adequacy),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            acute_finding: self.acute_finding.apply(current.acute_finding),
            mass_or_lesion: self.mass_or_lesion.apply(current.mass_or_lesion),
            haemorrhage: self.haemorrhage.apply(current.haemorrhage),
            infarct: self.infarct.apply(current.infarct),
            fracture: self.fracture.apply(current.fracture),
            infection_inflammation: self.infection_inflammation.apply(current.infection_inflammation),
            obstruction: self.obstruction.apply(current.obstruction),
            incidental_finding: self.incidental_finding.apply(current.incidental_finding),
            largest_lesion_size_mm: self.largest_lesion_size_mm.apply(current.largest_lesion_size_mm),
            radiation_dose_dlp: self.radiation_dose_dlp.apply(current.radiation_dose_dlp),
            impression: self.impression.apply(current.impression),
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
        .prefix("api/ct-scan-test-result/ct_scan_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
