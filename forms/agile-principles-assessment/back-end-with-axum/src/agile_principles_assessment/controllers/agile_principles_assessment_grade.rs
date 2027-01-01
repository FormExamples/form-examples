#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::agile_principles_assessment_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub agile_principles_assessment_id: Uuid,
    pub answered_count: i32,
    #[validate(range(min = -9.99, max = 9.99))]
    pub mean_score: Option<f64>,
    #[validate(range(min = -9.99, max = 9.99))]
    pub weighted_mean_score: Option<f64>,
    pub weights_customised: bool,
    pub maturity: String,
    pub top_action_1: String,
    pub top_action_2: String,
    pub top_action_3: String,
    #[validate(length(max = TEXT_MAX))]
    pub coach_notes: String,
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
            "INSERT INTO agile_principles_assessment_grades \
            (agile_principles_assessment_id, answered_count, mean_score, \
            weighted_mean_score, weights_customised, maturity, top_action_1, \
            top_action_2, top_action_3, coach_notes, signed_at, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            COALESCE($13, FALSE), COALESCE($14, '[]')) RETURNING *",
        )
        .bind(self.agile_principles_assessment_id)
        .bind(self.answered_count)
        .bind(self.mean_score)
        .bind(self.weighted_mean_score)
        .bind(self.weights_customised)
        .bind(&self.maturity)
        .bind(&self.top_action_1)
        .bind(&self.top_action_2)
        .bind(&self.top_action_3)
        .bind(&self.coach_notes)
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
            "UPDATE agile_principles_assessment_grades SET agile_principles_assessment_id \
            = $2, answered_count = $3, mean_score = $4, weighted_mean_score = $5, \
            weights_customised = $6, maturity = $7, top_action_1 = $8, top_action_2 = \
            $9, top_action_3 = $10, coach_notes = $11, signed_at = $12, graded_at = $13, \
            provisional = COALESCE($14, provisional), missing_items = COALESCE($15, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.agile_principles_assessment_id)
        .bind(self.answered_count)
        .bind(self.mean_score)
        .bind(self.weighted_mean_score)
        .bind(self.weights_customised)
        .bind(&self.maturity)
        .bind(&self.top_action_1)
        .bind(&self.top_action_2)
        .bind(&self.top_action_3)
        .bind(&self.coach_notes)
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
    pub agile_principles_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub answered_count: PatchValue<i32>,
    #[serde(default)]
    pub mean_score: PatchNullable<f64>,
    #[serde(default)]
    pub weighted_mean_score: PatchNullable<f64>,
    #[serde(default)]
    pub weights_customised: PatchValue<bool>,
    #[serde(default)]
    pub maturity: PatchValue<String>,
    #[serde(default)]
    pub top_action_1: PatchValue<String>,
    #[serde(default)]
    pub top_action_2: PatchValue<String>,
    #[serde(default)]
    pub top_action_3: PatchValue<String>,
    #[serde(default)]
    pub coach_notes: PatchValue<String>,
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
            agile_principles_assessment_id: self.agile_principles_assessment_id.apply(current.agile_principles_assessment_id),
            answered_count: self.answered_count.apply(current.answered_count),
            mean_score: self.mean_score.apply(current.mean_score),
            weighted_mean_score: self.weighted_mean_score.apply(current.weighted_mean_score),
            weights_customised: self.weights_customised.apply(current.weights_customised),
            maturity: self.maturity.apply(current.maturity),
            top_action_1: self.top_action_1.apply(current.top_action_1),
            top_action_2: self.top_action_2.apply(current.top_action_2),
            top_action_3: self.top_action_3.apply(current.top_action_3),
            coach_notes: self.coach_notes.apply(current.coach_notes),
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
        .prefix("api/agile-principles-assessment/agile_principles_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
