#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::news2_results::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    pub total_score: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_response: String,
    pub has_any_single_score_3: bool,
    pub supplemental_oxygen: String,
    pub scored_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub parameter_scores: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO news2_results (casualty_card_id, total_score, clinical_response, \
            has_any_single_score_3, supplemental_oxygen, scored_at, parameter_scores) \
            VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, '{}')) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(self.total_score)
        .bind(&self.clinical_response)
        .bind(self.has_any_single_score_3)
        .bind(&self.supplemental_oxygen)
        .bind(self.scored_at)
        .bind(&self.parameter_scores)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE news2_results SET casualty_card_id = $2, total_score = $3, \
            clinical_response = $4, has_any_single_score_3 = $5, supplemental_oxygen = \
            $6, scored_at = $7, parameter_scores = COALESCE($8, parameter_scores), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(self.total_score)
        .bind(&self.clinical_response)
        .bind(self.has_any_single_score_3)
        .bind(&self.supplemental_oxygen)
        .bind(self.scored_at)
        .bind(&self.parameter_scores)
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
    pub casualty_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_response: PatchValue<String>,
    #[serde(default)]
    pub has_any_single_score_3: PatchValue<bool>,
    #[serde(default)]
    pub supplemental_oxygen: PatchValue<String>,
    #[serde(default)]
    pub scored_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub parameter_scores: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            total_score: self.total_score.apply(current.total_score),
            clinical_response: self.clinical_response.apply(current.clinical_response),
            has_any_single_score_3: self.has_any_single_score_3.apply(current.has_any_single_score_3),
            supplemental_oxygen: self.supplemental_oxygen.apply(current.supplemental_oxygen),
            scored_at: self.scored_at.apply(current.scored_at),
            parameter_scores: Some(self.parameter_scores.apply(current.parameter_scores)),
        }
    }
}

#[debug_handler]
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    let existing = load_item(&ctx, id).await?;
    let merged = patch.apply_to(existing);
    merged.validate().map_err(|e| unprocessable(&e))?;
    let item = merged.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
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
        .prefix("api/casualty-card-form/news2_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
