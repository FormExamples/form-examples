#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::endoscopy_test_request_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub endoscopy_test_request_id: Uuid,
    pub appropriateness_score: Option<i32>,
    pub appropriateness_band: String,
    pub triage_tier: String,
    pub target_timeframe: String,
    pub two_week_wait_eligible: bool,
    pub two_week_wait_rationale: String,
    pub completeness_percent: Option<i32>,
    pub bleeding_points: Option<i32>,
    pub comorbidity_points: Option<i32>,
    pub risk_band: String,
    pub anticoagulant_action: String,
    pub recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_notes: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO endoscopy_test_request_grades (endoscopy_test_request_id, \
            appropriateness_score, appropriateness_band, triage_tier, target_timeframe, \
            two_week_wait_eligible, two_week_wait_rationale, completeness_percent, \
            bleeding_points, comorbidity_points, risk_band, anticoagulant_action, \
            recommendation, clinician_notes, signed_at, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, COALESCE($17, FALSE), COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.endoscopy_test_request_id)
        .bind(self.appropriateness_score)
        .bind(&self.appropriateness_band)
        .bind(&self.triage_tier)
        .bind(&self.target_timeframe)
        .bind(self.two_week_wait_eligible)
        .bind(&self.two_week_wait_rationale)
        .bind(self.completeness_percent)
        .bind(self.bleeding_points)
        .bind(self.comorbidity_points)
        .bind(&self.risk_band)
        .bind(&self.anticoagulant_action)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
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
            "UPDATE endoscopy_test_request_grades SET endoscopy_test_request_id = $2, \
            appropriateness_score = $3, appropriateness_band = $4, triage_tier = $5, \
            target_timeframe = $6, two_week_wait_eligible = $7, two_week_wait_rationale \
            = $8, completeness_percent = $9, bleeding_points = $10, comorbidity_points = \
            $11, risk_band = $12, anticoagulant_action = $13, recommendation = $14, \
            clinician_notes = $15, signed_at = $16, graded_at = $17, provisional = \
            COALESCE($18, provisional), missing_items = COALESCE($19, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(self.endoscopy_test_request_id)
        .bind(self.appropriateness_score)
        .bind(&self.appropriateness_band)
        .bind(&self.triage_tier)
        .bind(&self.target_timeframe)
        .bind(self.two_week_wait_eligible)
        .bind(&self.two_week_wait_rationale)
        .bind(self.completeness_percent)
        .bind(self.bleeding_points)
        .bind(self.comorbidity_points)
        .bind(&self.risk_band)
        .bind(&self.anticoagulant_action)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
        .bind(self.signed_at)
        .bind(self.graded_at)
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
    pub endoscopy_test_request_id: PatchValue<Uuid>,
    #[serde(default)]
    pub appropriateness_score: PatchNullable<i32>,
    #[serde(default)]
    pub appropriateness_band: PatchValue<String>,
    #[serde(default)]
    pub triage_tier: PatchValue<String>,
    #[serde(default)]
    pub target_timeframe: PatchValue<String>,
    #[serde(default)]
    pub two_week_wait_eligible: PatchValue<bool>,
    #[serde(default)]
    pub two_week_wait_rationale: PatchValue<String>,
    #[serde(default)]
    pub completeness_percent: PatchNullable<i32>,
    #[serde(default)]
    pub bleeding_points: PatchNullable<i32>,
    #[serde(default)]
    pub comorbidity_points: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_action: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            endoscopy_test_request_id: self.endoscopy_test_request_id.apply(current.endoscopy_test_request_id),
            appropriateness_score: self.appropriateness_score.apply(current.appropriateness_score),
            appropriateness_band: self.appropriateness_band.apply(current.appropriateness_band),
            triage_tier: self.triage_tier.apply(current.triage_tier),
            target_timeframe: self.target_timeframe.apply(current.target_timeframe),
            two_week_wait_eligible: self.two_week_wait_eligible.apply(current.two_week_wait_eligible),
            two_week_wait_rationale: self.two_week_wait_rationale.apply(current.two_week_wait_rationale),
            completeness_percent: self.completeness_percent.apply(current.completeness_percent),
            bleeding_points: self.bleeding_points.apply(current.bleeding_points),
            comorbidity_points: self.comorbidity_points.apply(current.comorbidity_points),
            risk_band: self.risk_band.apply(current.risk_band),
            anticoagulant_action: self.anticoagulant_action.apply(current.anticoagulant_action),
            recommendation: self.recommendation.apply(current.recommendation),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
            signed_at: self.signed_at.apply(current.signed_at),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/endoscopy-test-request/endoscopy_test_request_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
