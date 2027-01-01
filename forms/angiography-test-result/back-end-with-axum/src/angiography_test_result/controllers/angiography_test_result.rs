#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::angiography_test_results::Model;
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
    pub angiography_type: String,
    pub body_region: String,
    pub contrast_used: String,
    pub examination_adequacy: String,
    pub clinical_history: String,
    pub comparison_with_previous: String,
    pub findings_narrative: String,
    pub significant_stenosis: bool,
    pub occlusion: bool,
    pub aneurysm: bool,
    pub dissection: bool,
    pub active_extravasation: bool,
    pub thrombus: bool,
    pub normal_vessels: bool,
    pub incidental_finding: bool,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub max_stenosis_percent: Option<f64>,
    pub intervention_performed: bool,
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
            "INSERT INTO angiography_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            angiography_type, body_region, contrast_used, examination_adequacy, \
            clinical_history, comparison_with_previous, findings_narrative, \
            significant_stenosis, occlusion, aneurysm, dissection, active_extravasation, \
            thrombus, normal_vessels, incidental_finding, max_stenosis_percent, \
            intervention_performed, impression, reporting_category, \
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
        .bind(&self.angiography_type)
        .bind(&self.body_region)
        .bind(&self.contrast_used)
        .bind(&self.examination_adequacy)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(&self.findings_narrative)
        .bind(self.significant_stenosis)
        .bind(self.occlusion)
        .bind(self.aneurysm)
        .bind(self.dissection)
        .bind(self.active_extravasation)
        .bind(self.thrombus)
        .bind(self.normal_vessels)
        .bind(self.incidental_finding)
        .bind(self.max_stenosis_percent)
        .bind(self.intervention_performed)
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
            "UPDATE angiography_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, report_status = $5, performed_date = $6, \
            reported_date = $7, angiography_type = $8, body_region = $9, contrast_used = \
            $10, examination_adequacy = $11, clinical_history = $12, \
            comparison_with_previous = $13, findings_narrative = $14, \
            significant_stenosis = $15, occlusion = $16, aneurysm = $17, dissection = \
            $18, active_extravasation = $19, thrombus = $20, normal_vessels = $21, \
            incidental_finding = $22, max_stenosis_percent = $23, intervention_performed \
            = $24, impression = $25, reporting_category = $26, recommended_follow_up = \
            $27, critical_result_communicated = $28, reported_to = $29, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.angiography_type)
        .bind(&self.body_region)
        .bind(&self.contrast_used)
        .bind(&self.examination_adequacy)
        .bind(&self.clinical_history)
        .bind(&self.comparison_with_previous)
        .bind(&self.findings_narrative)
        .bind(self.significant_stenosis)
        .bind(self.occlusion)
        .bind(self.aneurysm)
        .bind(self.dissection)
        .bind(self.active_extravasation)
        .bind(self.thrombus)
        .bind(self.normal_vessels)
        .bind(self.incidental_finding)
        .bind(self.max_stenosis_percent)
        .bind(self.intervention_performed)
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
    pub angiography_type: PatchValue<String>,
    #[serde(default)]
    pub body_region: PatchValue<String>,
    #[serde(default)]
    pub contrast_used: PatchValue<String>,
    #[serde(default)]
    pub examination_adequacy: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub significant_stenosis: PatchValue<bool>,
    #[serde(default)]
    pub occlusion: PatchValue<bool>,
    #[serde(default)]
    pub aneurysm: PatchValue<bool>,
    #[serde(default)]
    pub dissection: PatchValue<bool>,
    #[serde(default)]
    pub active_extravasation: PatchValue<bool>,
    #[serde(default)]
    pub thrombus: PatchValue<bool>,
    #[serde(default)]
    pub normal_vessels: PatchValue<bool>,
    #[serde(default)]
    pub incidental_finding: PatchValue<bool>,
    #[serde(default)]
    pub max_stenosis_percent: PatchNullable<f64>,
    #[serde(default)]
    pub intervention_performed: PatchValue<bool>,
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
            angiography_type: self.angiography_type.apply(current.angiography_type),
            body_region: self.body_region.apply(current.body_region),
            contrast_used: self.contrast_used.apply(current.contrast_used),
            examination_adequacy: self.examination_adequacy.apply(current.examination_adequacy),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            significant_stenosis: self.significant_stenosis.apply(current.significant_stenosis),
            occlusion: self.occlusion.apply(current.occlusion),
            aneurysm: self.aneurysm.apply(current.aneurysm),
            dissection: self.dissection.apply(current.dissection),
            active_extravasation: self.active_extravasation.apply(current.active_extravasation),
            thrombus: self.thrombus.apply(current.thrombus),
            normal_vessels: self.normal_vessels.apply(current.normal_vessels),
            incidental_finding: self.incidental_finding.apply(current.incidental_finding),
            max_stenosis_percent: self.max_stenosis_percent.apply(current.max_stenosis_percent),
            intervention_performed: self.intervention_performed.apply(current.intervention_performed),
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
        .prefix("api/angiography-test-result/angiography_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
