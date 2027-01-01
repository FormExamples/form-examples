//! Inpatient clinical note grade controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::inpatient_clinical_note_grades::Model;

/// Parameters accepted when creating or updating a inpatient clinical note grade record.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Status.
    pub status: String,
    /// Completeness percent.
    pub completeness_percent: Option<i32>,
    /// Required component count.
    pub required_component_count: Option<i32>,
    /// Documented component count.
    pub documented_component_count: Option<i32>,
    /// Acuity band.
    pub acuity_band: String,
    /// Computed acuity band.
    pub computed_acuity_band: String,
    /// News2 total.
    pub news2_total: Option<i32>,
    /// Header documented.
    pub header_documented: String,
    /// Interval history documented.
    pub interval_history_documented: String,
    /// Observations documented.
    pub observations_documented: String,
    /// Examination documented.
    pub examination_documented: String,
    /// Investigations documented.
    pub investigations_documented: String,
    /// Problems documented.
    pub problems_documented: String,
    /// Medications documented.
    pub medications_documented: String,
    /// Risk assessments documented.
    pub risk_assessments_documented: String,
    /// Impression documented.
    pub impression_documented: String,
    /// Plan documented.
    pub plan_documented: String,
    /// Escalation documented.
    pub escalation_documented: String,
    /// Communication documented.
    pub communication_documented: String,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Inpatient clinical note ID.
    pub inpatient_clinical_note_id: Uuid,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO inpatient_clinical_note_grades (status, completeness_percent, \
            required_component_count, documented_component_count, acuity_band, \
            computed_acuity_band, news2_total, header_documented, \
            interval_history_documented, observations_documented, \
            examination_documented, investigations_documented, problems_documented, \
            medications_documented, risk_assessments_documented, impression_documented, \
            plan_documented, escalation_documented, communication_documented, graded_at, \
            inpatient_clinical_note_id, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, \
            $20, $21, COALESCE($22, FALSE), COALESCE($23, '[]')) RETURNING *",
        )
        .bind(&self.status)
        .bind(self.completeness_percent)
        .bind(self.required_component_count)
        .bind(self.documented_component_count)
        .bind(&self.acuity_band)
        .bind(&self.computed_acuity_band)
        .bind(self.news2_total)
        .bind(&self.header_documented)
        .bind(&self.interval_history_documented)
        .bind(&self.observations_documented)
        .bind(&self.examination_documented)
        .bind(&self.investigations_documented)
        .bind(&self.problems_documented)
        .bind(&self.medications_documented)
        .bind(&self.risk_assessments_documented)
        .bind(&self.impression_documented)
        .bind(&self.plan_documented)
        .bind(&self.escalation_documented)
        .bind(&self.communication_documented)
        .bind(self.graded_at)
        .bind(self.inpatient_clinical_note_id)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE inpatient_clinical_note_grades SET status = $2, completeness_percent \
            = $3, required_component_count = $4, documented_component_count = $5, \
            acuity_band = $6, computed_acuity_band = $7, news2_total = $8, \
            header_documented = $9, interval_history_documented = $10, \
            observations_documented = $11, examination_documented = $12, \
            investigations_documented = $13, problems_documented = $14, \
            medications_documented = $15, risk_assessments_documented = $16, \
            impression_documented = $17, plan_documented = $18, escalation_documented = \
            $19, communication_documented = $20, graded_at = $21, \
            inpatient_clinical_note_id = $22, provisional = COALESCE($23, provisional), \
            missing_items = COALESCE($24, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($25::timestamptz IS NULL OR updated_at = $25) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(self.completeness_percent)
        .bind(self.required_component_count)
        .bind(self.documented_component_count)
        .bind(&self.acuity_band)
        .bind(&self.computed_acuity_band)
        .bind(self.news2_total)
        .bind(&self.header_documented)
        .bind(&self.interval_history_documented)
        .bind(&self.observations_documented)
        .bind(&self.examination_documented)
        .bind(&self.investigations_documented)
        .bind(&self.problems_documented)
        .bind(&self.medications_documented)
        .bind(&self.risk_assessments_documented)
        .bind(&self.impression_documented)
        .bind(&self.plan_documented)
        .bind(&self.escalation_documented)
        .bind(&self.communication_documented)
        .bind(self.graded_at)
        .bind(self.inpatient_clinical_note_id)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every inpatient clinical note grade record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new inpatient clinical note grade record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Status.
    #[serde(default)]
    pub status: PatchValue<String>,
    /// Completeness percent.
    #[serde(default)]
    pub completeness_percent: PatchNullable<i32>,
    /// Required component count.
    #[serde(default)]
    pub required_component_count: PatchNullable<i32>,
    /// Documented component count.
    #[serde(default)]
    pub documented_component_count: PatchNullable<i32>,
    /// Acuity band.
    #[serde(default)]
    pub acuity_band: PatchValue<String>,
    /// Computed acuity band.
    #[serde(default)]
    pub computed_acuity_band: PatchValue<String>,
    /// News2 total.
    #[serde(default)]
    pub news2_total: PatchNullable<i32>,
    /// Header documented.
    #[serde(default)]
    pub header_documented: PatchValue<String>,
    /// Interval history documented.
    #[serde(default)]
    pub interval_history_documented: PatchValue<String>,
    /// Observations documented.
    #[serde(default)]
    pub observations_documented: PatchValue<String>,
    /// Examination documented.
    #[serde(default)]
    pub examination_documented: PatchValue<String>,
    /// Investigations documented.
    #[serde(default)]
    pub investigations_documented: PatchValue<String>,
    /// Problems documented.
    #[serde(default)]
    pub problems_documented: PatchValue<String>,
    /// Medications documented.
    #[serde(default)]
    pub medications_documented: PatchValue<String>,
    /// Risk assessments documented.
    #[serde(default)]
    pub risk_assessments_documented: PatchValue<String>,
    /// Impression documented.
    #[serde(default)]
    pub impression_documented: PatchValue<String>,
    /// Plan documented.
    #[serde(default)]
    pub plan_documented: PatchValue<String>,
    /// Escalation documented.
    #[serde(default)]
    pub escalation_documented: PatchValue<String>,
    /// Communication documented.
    #[serde(default)]
    pub communication_documented: PatchValue<String>,
    /// Graded at.
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    /// Inpatient clinical note ID.
    #[serde(default)]
    pub inpatient_clinical_note_id: PatchValue<Uuid>,
    /// Provisional.
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            completeness_percent: self.completeness_percent.apply(current.completeness_percent),
            required_component_count: self.required_component_count.apply(current.required_component_count),
            documented_component_count: self.documented_component_count.apply(current.documented_component_count),
            acuity_band: self.acuity_band.apply(current.acuity_band),
            computed_acuity_band: self.computed_acuity_band.apply(current.computed_acuity_band),
            news2_total: self.news2_total.apply(current.news2_total),
            header_documented: self.header_documented.apply(current.header_documented),
            interval_history_documented: self.interval_history_documented.apply(current.interval_history_documented),
            observations_documented: self.observations_documented.apply(current.observations_documented),
            examination_documented: self.examination_documented.apply(current.examination_documented),
            investigations_documented: self.investigations_documented.apply(current.investigations_documented),
            problems_documented: self.problems_documented.apply(current.problems_documented),
            medications_documented: self.medications_documented.apply(current.medications_documented),
            risk_assessments_documented: self.risk_assessments_documented.apply(current.risk_assessments_documented),
            impression_documented: self.impression_documented.apply(current.impression_documented),
            plan_documented: self.plan_documented.apply(current.plan_documented),
            escalation_documented: self.escalation_documented.apply(current.escalation_documented),
            communication_documented: self.communication_documented.apply(current.communication_documented),
            graded_at: self.graded_at.apply(current.graded_at),
            inpatient_clinical_note_id: self.inpatient_clinical_note_id.apply(current.inpatient_clinical_note_id),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
        }
    }
}

/// Merge patch.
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
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

/// Update the inpatient clinical note grade record identified by `id`.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Remove the inpatient clinical note grade record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single inpatient clinical note grade record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the inpatient clinical note grades resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/inpatient-clinical-note/inpatient_clinical_note_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
