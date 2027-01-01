#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::issue_tracker_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub issue_tracker_id: Uuid,
    pub score_by_priority_rank: Option<i32>,
    pub score_by_severity_of_impact: Option<i32>,
    pub score_by_magnitude_of_damage: Option<i32>,
    pub score_by_harm_grade: Option<i32>,
    pub score_by_failure_condition: String,
    pub score_by_moscow_requirement: Option<i32>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub score_by_frequency_percent: Option<f64>,
    pub computed_composite_priority: String,
    pub final_composite_priority: String,
    pub override_reason: String,
    pub recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub triage_notes: String,
    pub signed_by: String,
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
            "INSERT INTO issue_tracker_grades (issue_tracker_id, score_by_priority_rank, \
            score_by_severity_of_impact, score_by_magnitude_of_damage, \
            score_by_harm_grade, score_by_failure_condition, \
            score_by_moscow_requirement, score_by_frequency_percent, \
            computed_composite_priority, final_composite_priority, override_reason, \
            recommendation, triage_notes, signed_by, signed_at, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, COALESCE($17, FALSE), COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.issue_tracker_id)
        .bind(self.score_by_priority_rank)
        .bind(self.score_by_severity_of_impact)
        .bind(self.score_by_magnitude_of_damage)
        .bind(self.score_by_harm_grade)
        .bind(&self.score_by_failure_condition)
        .bind(self.score_by_moscow_requirement)
        .bind(self.score_by_frequency_percent)
        .bind(&self.computed_composite_priority)
        .bind(&self.final_composite_priority)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.triage_notes)
        .bind(&self.signed_by)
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
            "UPDATE issue_tracker_grades SET issue_tracker_id = $2, \
            score_by_priority_rank = $3, score_by_severity_of_impact = $4, \
            score_by_magnitude_of_damage = $5, score_by_harm_grade = $6, \
            score_by_failure_condition = $7, score_by_moscow_requirement = $8, \
            score_by_frequency_percent = $9, computed_composite_priority = $10, \
            final_composite_priority = $11, override_reason = $12, recommendation = $13, \
            triage_notes = $14, signed_by = $15, signed_at = $16, graded_at = $17, \
            provisional = COALESCE($18, provisional), missing_items = COALESCE($19, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.issue_tracker_id)
        .bind(self.score_by_priority_rank)
        .bind(self.score_by_severity_of_impact)
        .bind(self.score_by_magnitude_of_damage)
        .bind(self.score_by_harm_grade)
        .bind(&self.score_by_failure_condition)
        .bind(self.score_by_moscow_requirement)
        .bind(self.score_by_frequency_percent)
        .bind(&self.computed_composite_priority)
        .bind(&self.final_composite_priority)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.triage_notes)
        .bind(&self.signed_by)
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
    pub issue_tracker_id: PatchValue<Uuid>,
    #[serde(default)]
    pub score_by_priority_rank: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_severity_of_impact: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_magnitude_of_damage: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_harm_grade: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_failure_condition: PatchValue<String>,
    #[serde(default)]
    pub score_by_moscow_requirement: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_frequency_percent: PatchNullable<f64>,
    #[serde(default)]
    pub computed_composite_priority: PatchValue<String>,
    #[serde(default)]
    pub final_composite_priority: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub triage_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by: PatchValue<String>,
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
            issue_tracker_id: self.issue_tracker_id.apply(current.issue_tracker_id),
            score_by_priority_rank: self.score_by_priority_rank.apply(current.score_by_priority_rank),
            score_by_severity_of_impact: self.score_by_severity_of_impact.apply(current.score_by_severity_of_impact),
            score_by_magnitude_of_damage: self.score_by_magnitude_of_damage.apply(current.score_by_magnitude_of_damage),
            score_by_harm_grade: self.score_by_harm_grade.apply(current.score_by_harm_grade),
            score_by_failure_condition: self.score_by_failure_condition.apply(current.score_by_failure_condition),
            score_by_moscow_requirement: self.score_by_moscow_requirement.apply(current.score_by_moscow_requirement),
            score_by_frequency_percent: self.score_by_frequency_percent.apply(current.score_by_frequency_percent),
            computed_composite_priority: self.computed_composite_priority.apply(current.computed_composite_priority),
            final_composite_priority: self.final_composite_priority.apply(current.final_composite_priority),
            override_reason: self.override_reason.apply(current.override_reason),
            recommendation: self.recommendation.apply(current.recommendation),
            triage_notes: self.triage_notes.apply(current.triage_notes),
            signed_by: self.signed_by.apply(current.signed_by),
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
        .prefix("api/issue-tracker/issue_tracker_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
