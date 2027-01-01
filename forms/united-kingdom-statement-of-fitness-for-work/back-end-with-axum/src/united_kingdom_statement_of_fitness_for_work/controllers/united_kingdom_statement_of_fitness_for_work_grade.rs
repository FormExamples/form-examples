#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_kingdom_statement_of_fitness_for_work_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub united_kingdom_statement_of_fitness_for_work_id: Uuid,
    pub fitness_category: String,
    pub adaptation_intensity: String,
    pub adaptation_count: i32,
    pub period_days: Option<i32>,
    pub period_compliance: String,
    pub recommendation: String,
    pub is_within_first_six_months_of_condition: String,
    pub is_valid: String,
    #[validate(length(max = TEXT_MAX))]
    pub grader_notes: String,
    pub graded_at: DateTimeWithTimeZone,
    pub clinician_override: String,
    pub clinician_override_reason: String,
    pub clinician_final_recommendation: String,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_kingdom_statement_of_fitness_for_work_grades \
            (united_kingdom_statement_of_fitness_for_work_id, fitness_category, \
            adaptation_intensity, adaptation_count, period_days, period_compliance, \
            recommendation, is_within_first_six_months_of_condition, is_valid, \
            grader_notes, graded_at, clinician_override, clinician_override_reason, \
            clinician_final_recommendation, provisional, missing_items) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, COALESCE($15, FALSE), \
            COALESCE($16, '[]')) RETURNING *",
        )
        .bind(self.united_kingdom_statement_of_fitness_for_work_id)
        .bind(&self.fitness_category)
        .bind(&self.adaptation_intensity)
        .bind(self.adaptation_count)
        .bind(self.period_days)
        .bind(&self.period_compliance)
        .bind(&self.recommendation)
        .bind(&self.is_within_first_six_months_of_condition)
        .bind(&self.is_valid)
        .bind(&self.grader_notes)
        .bind(self.graded_at)
        .bind(&self.clinician_override)
        .bind(&self.clinician_override_reason)
        .bind(&self.clinician_final_recommendation)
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
            "UPDATE united_kingdom_statement_of_fitness_for_work_grades SET \
            united_kingdom_statement_of_fitness_for_work_id = $2, fitness_category = $3, \
            adaptation_intensity = $4, adaptation_count = $5, period_days = $6, \
            period_compliance = $7, recommendation = $8, \
            is_within_first_six_months_of_condition = $9, is_valid = $10, grader_notes = \
            $11, graded_at = $12, clinician_override = $13, clinician_override_reason = \
            $14, clinician_final_recommendation = $15, provisional = COALESCE($16, \
            provisional), missing_items = COALESCE($17, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.united_kingdom_statement_of_fitness_for_work_id)
        .bind(&self.fitness_category)
        .bind(&self.adaptation_intensity)
        .bind(self.adaptation_count)
        .bind(self.period_days)
        .bind(&self.period_compliance)
        .bind(&self.recommendation)
        .bind(&self.is_within_first_six_months_of_condition)
        .bind(&self.is_valid)
        .bind(&self.grader_notes)
        .bind(self.graded_at)
        .bind(&self.clinician_override)
        .bind(&self.clinician_override_reason)
        .bind(&self.clinician_final_recommendation)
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
    pub united_kingdom_statement_of_fitness_for_work_id: PatchValue<Uuid>,
    #[serde(default)]
    pub fitness_category: PatchValue<String>,
    #[serde(default)]
    pub adaptation_intensity: PatchValue<String>,
    #[serde(default)]
    pub adaptation_count: PatchValue<i32>,
    #[serde(default)]
    pub period_days: PatchNullable<i32>,
    #[serde(default)]
    pub period_compliance: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub is_within_first_six_months_of_condition: PatchValue<String>,
    #[serde(default)]
    pub is_valid: PatchValue<String>,
    #[serde(default)]
    pub grader_notes: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub clinician_override: PatchValue<String>,
    #[serde(default)]
    pub clinician_override_reason: PatchValue<String>,
    #[serde(default)]
    pub clinician_final_recommendation: PatchValue<String>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            united_kingdom_statement_of_fitness_for_work_id: self.united_kingdom_statement_of_fitness_for_work_id.apply(current.united_kingdom_statement_of_fitness_for_work_id),
            fitness_category: self.fitness_category.apply(current.fitness_category),
            adaptation_intensity: self.adaptation_intensity.apply(current.adaptation_intensity),
            adaptation_count: self.adaptation_count.apply(current.adaptation_count),
            period_days: self.period_days.apply(current.period_days),
            period_compliance: self.period_compliance.apply(current.period_compliance),
            recommendation: self.recommendation.apply(current.recommendation),
            is_within_first_six_months_of_condition: self.is_within_first_six_months_of_condition.apply(current.is_within_first_six_months_of_condition),
            is_valid: self.is_valid.apply(current.is_valid),
            grader_notes: self.grader_notes.apply(current.grader_notes),
            graded_at: self.graded_at.apply(current.graded_at),
            clinician_override: self.clinician_override.apply(current.clinician_override),
            clinician_override_reason: self.clinician_override_reason.apply(current.clinician_override_reason),
            clinician_final_recommendation: self.clinician_final_recommendation.apply(current.clinician_final_recommendation),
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
        .prefix("api/united-kingdom-statement-of-fitness-for-work/united_kingdom_statement_of_fitness_for_work_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
