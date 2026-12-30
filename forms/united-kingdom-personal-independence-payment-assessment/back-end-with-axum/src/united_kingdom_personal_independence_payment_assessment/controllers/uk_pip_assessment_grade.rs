#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::uk_pip_assessment_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub score: Option<i32>,
    pub daily_living_points: i32,
    pub mobility_points: i32,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommended_action: String,
    pub graded_at: DateTimeWithTimeZone,
    pub uk_pip_assessment_id: Uuid,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO uk_pip_assessment_grades (score, daily_living_points, mobility_points, risk_band, recommended_action, graded_at, uk_pip_assessment_id, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8, FALSE), COALESCE($9, '[]')) RETURNING *",
        )
        .bind(self.score)
        .bind(self.daily_living_points)
        .bind(self.mobility_points)
        .bind(&self.risk_band)
        .bind(&self.recommended_action)
        .bind(self.graded_at)
        .bind(self.uk_pip_assessment_id)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .fetch_one(db)
        .await
    }

    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE uk_pip_assessment_grades SET score = $2, daily_living_points = $3, mobility_points = $4, risk_band = $5, recommended_action = $6, graded_at = $7, uk_pip_assessment_id = $8, provisional = COALESCE($9, provisional), missing_items = COALESCE($10, missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.score)
        .bind(self.daily_living_points)
        .bind(self.mobility_points)
        .bind(&self.risk_band)
        .bind(&self.recommended_action)
        .bind(self.graded_at)
        .bind(self.uk_pip_assessment_id)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    pub score: PatchNullable<i32>,
    #[serde(default)]
    pub daily_living_points: PatchValue<i32>,
    #[serde(default)]
    pub mobility_points: PatchValue<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub recommended_action: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub uk_pip_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            score: self.score.apply(current.score),
            daily_living_points: self.daily_living_points.apply(current.daily_living_points),
            mobility_points: self.mobility_points.apply(current.mobility_points),
            risk_band: self.risk_band.apply(current.risk_band),
            recommended_action: self.recommended_action.apply(current.recommended_action),
            graded_at: self.graded_at.apply(current.graded_at),
            uk_pip_assessment_id: self.uk_pip_assessment_id.apply(current.uk_pip_assessment_id),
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
        .prefix("api/united-kingdom-personal-independence-payment-assessment/uk_pip_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
