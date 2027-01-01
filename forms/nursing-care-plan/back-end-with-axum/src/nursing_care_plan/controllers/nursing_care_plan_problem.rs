#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::nursing_care_plan_problems::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub nursing_care_plan_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub problem_statement: String,
    pub adl_category: String,
    pub actual_or_potential: String,
    #[validate(length(max = TEXT_MAX))]
    pub assessment_data: String,
    pub linked_risk: String,
    #[validate(length(max = TEXT_MAX))]
    pub evaluation_note: String,
    pub goal_met: String,
    #[validate(custom(function = "plausible_date"))]
    pub next_review_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO nursing_care_plan_problems (nursing_care_plan_id, \
            problem_statement, adl_category, actual_or_potential, assessment_data, \
            linked_risk, evaluation_note, goal_met, next_review_date) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.nursing_care_plan_id)
        .bind(&self.problem_statement)
        .bind(&self.adl_category)
        .bind(&self.actual_or_potential)
        .bind(&self.assessment_data)
        .bind(&self.linked_risk)
        .bind(&self.evaluation_note)
        .bind(&self.goal_met)
        .bind(self.next_review_date)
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
            "UPDATE nursing_care_plan_problems SET nursing_care_plan_id = $2, \
            problem_statement = $3, adl_category = $4, actual_or_potential = $5, \
            assessment_data = $6, linked_risk = $7, evaluation_note = $8, goal_met = $9, \
            next_review_date = $10, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.nursing_care_plan_id)
        .bind(&self.problem_statement)
        .bind(&self.adl_category)
        .bind(&self.actual_or_potential)
        .bind(&self.assessment_data)
        .bind(&self.linked_risk)
        .bind(&self.evaluation_note)
        .bind(&self.goal_met)
        .bind(self.next_review_date)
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
    pub nursing_care_plan_id: PatchValue<Uuid>,
    #[serde(default)]
    pub problem_statement: PatchValue<String>,
    #[serde(default)]
    pub adl_category: PatchValue<String>,
    #[serde(default)]
    pub actual_or_potential: PatchValue<String>,
    #[serde(default)]
    pub assessment_data: PatchValue<String>,
    #[serde(default)]
    pub linked_risk: PatchValue<String>,
    #[serde(default)]
    pub evaluation_note: PatchValue<String>,
    #[serde(default)]
    pub goal_met: PatchValue<String>,
    #[serde(default)]
    pub next_review_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            nursing_care_plan_id: self.nursing_care_plan_id.apply(current.nursing_care_plan_id),
            problem_statement: self.problem_statement.apply(current.problem_statement),
            adl_category: self.adl_category.apply(current.adl_category),
            actual_or_potential: self.actual_or_potential.apply(current.actual_or_potential),
            assessment_data: self.assessment_data.apply(current.assessment_data),
            linked_risk: self.linked_risk.apply(current.linked_risk),
            evaluation_note: self.evaluation_note.apply(current.evaluation_note),
            goal_met: self.goal_met.apply(current.goal_met),
            next_review_date: self.next_review_date.apply(current.next_review_date),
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
        .prefix("api/nursing-care-plan/nursing_care_plan_problems/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
