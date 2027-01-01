#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::blood_cross_match_test_results::Model;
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
    pub request_type: String,
    pub clinical_history: String,
    pub abo_group: String,
    pub rhd_group: String,
    pub antibody_screen_result: String,
    pub antibodies_identified: String,
    pub crossmatch_result: String,
    pub component: String,
    pub units_crossmatched: Option<i32>,
    pub units_available: Option<i32>,
    pub two_sample_rule_met: bool,
    pub special_requirements: String,
    pub historical_group_concordant: bool,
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
            "INSERT INTO blood_cross_match_test_results (patient_id, clinician_id, \
            originating_request_reference, report_status, performed_date, reported_date, \
            request_type, clinical_history, abo_group, rhd_group, \
            antibody_screen_result, antibodies_identified, crossmatch_result, component, \
            units_crossmatched, units_available, two_sample_rule_met, \
            special_requirements, historical_group_concordant, overall_result_status, \
            findings_narrative, impression, reporting_category, recommended_follow_up, \
            critical_result_communicated, reported_to) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.request_type)
        .bind(&self.clinical_history)
        .bind(&self.abo_group)
        .bind(&self.rhd_group)
        .bind(&self.antibody_screen_result)
        .bind(&self.antibodies_identified)
        .bind(&self.crossmatch_result)
        .bind(&self.component)
        .bind(self.units_crossmatched)
        .bind(self.units_available)
        .bind(self.two_sample_rule_met)
        .bind(&self.special_requirements)
        .bind(self.historical_group_concordant)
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
            "UPDATE blood_cross_match_test_results SET patient_id = $2, clinician_id = \
            $3, originating_request_reference = $4, report_status = $5, performed_date = \
            $6, reported_date = $7, request_type = $8, clinical_history = $9, abo_group \
            = $10, rhd_group = $11, antibody_screen_result = $12, antibodies_identified \
            = $13, crossmatch_result = $14, component = $15, units_crossmatched = $16, \
            units_available = $17, two_sample_rule_met = $18, special_requirements = \
            $19, historical_group_concordant = $20, overall_result_status = $21, \
            findings_narrative = $22, impression = $23, reporting_category = $24, \
            recommended_follow_up = $25, critical_result_communicated = $26, reported_to \
            = $27, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.report_status)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.request_type)
        .bind(&self.clinical_history)
        .bind(&self.abo_group)
        .bind(&self.rhd_group)
        .bind(&self.antibody_screen_result)
        .bind(&self.antibodies_identified)
        .bind(&self.crossmatch_result)
        .bind(&self.component)
        .bind(self.units_crossmatched)
        .bind(self.units_available)
        .bind(self.two_sample_rule_met)
        .bind(&self.special_requirements)
        .bind(self.historical_group_concordant)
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
    pub request_type: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub abo_group: PatchValue<String>,
    #[serde(default)]
    pub rhd_group: PatchValue<String>,
    #[serde(default)]
    pub antibody_screen_result: PatchValue<String>,
    #[serde(default)]
    pub antibodies_identified: PatchValue<String>,
    #[serde(default)]
    pub crossmatch_result: PatchValue<String>,
    #[serde(default)]
    pub component: PatchValue<String>,
    #[serde(default)]
    pub units_crossmatched: PatchNullable<i32>,
    #[serde(default)]
    pub units_available: PatchNullable<i32>,
    #[serde(default)]
    pub two_sample_rule_met: PatchValue<bool>,
    #[serde(default)]
    pub special_requirements: PatchValue<String>,
    #[serde(default)]
    pub historical_group_concordant: PatchValue<bool>,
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
            request_type: self.request_type.apply(current.request_type),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            abo_group: self.abo_group.apply(current.abo_group),
            rhd_group: self.rhd_group.apply(current.rhd_group),
            antibody_screen_result: self.antibody_screen_result.apply(current.antibody_screen_result),
            antibodies_identified: self.antibodies_identified.apply(current.antibodies_identified),
            crossmatch_result: self.crossmatch_result.apply(current.crossmatch_result),
            component: self.component.apply(current.component),
            units_crossmatched: self.units_crossmatched.apply(current.units_crossmatched),
            units_available: self.units_available.apply(current.units_available),
            two_sample_rule_met: self.two_sample_rule_met.apply(current.two_sample_rule_met),
            special_requirements: self.special_requirements.apply(current.special_requirements),
            historical_group_concordant: self.historical_group_concordant.apply(current.historical_group_concordant),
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
        .prefix("api/blood-cross-match-test-result/blood_cross_match_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
