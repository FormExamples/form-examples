#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub status: String,
    #[serde(default)]
    pub neck_score: Option<i32>,
    #[serde(default)]
    pub trunk_score: Option<i32>,
    #[serde(default)]
    pub leg_score: Option<i32>,
    #[serde(default)]
    pub upper_arm_score: Option<i32>,
    #[serde(default)]
    pub lower_arm_score: Option<i32>,
    #[serde(default)]
    pub wrist_score: Option<i32>,
    #[serde(default)]
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub load_weight_kg: Option<f64>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub shock_force: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub coupling_quality: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub static_posture: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub repeated_small_movements: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub rapid_posture_change: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessments (patient_id, status, neck_score, trunk_score, \
            leg_score, upper_arm_score, lower_arm_score, wrist_score, load_weight_kg, \
            shock_force, coupling_quality, static_posture, repeated_small_movements, \
            rapid_posture_change) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            COALESCE($10, ''), COALESCE($11, ''), COALESCE($12, ''), COALESCE($13, ''), \
            COALESCE($14, '')) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(self.neck_score)
        .bind(self.trunk_score)
        .bind(self.leg_score)
        .bind(self.upper_arm_score)
        .bind(self.lower_arm_score)
        .bind(self.wrist_score)
        .bind(self.load_weight_kg)
        .bind(&self.shock_force)
        .bind(&self.coupling_quality)
        .bind(&self.static_posture)
        .bind(&self.repeated_small_movements)
        .bind(&self.rapid_posture_change)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE assessments SET patient_id = $2, status = $3, neck_score = $4, \
            trunk_score = $5, leg_score = $6, upper_arm_score = $7, lower_arm_score = \
            $8, wrist_score = $9, load_weight_kg = $10, shock_force = COALESCE($11, \
            shock_force), coupling_quality = COALESCE($12, coupling_quality), \
            static_posture = COALESCE($13, static_posture), repeated_small_movements = \
            COALESCE($14, repeated_small_movements), rapid_posture_change = \
            COALESCE($15, rapid_posture_change), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(self.neck_score)
        .bind(self.trunk_score)
        .bind(self.leg_score)
        .bind(self.upper_arm_score)
        .bind(self.lower_arm_score)
        .bind(self.wrist_score)
        .bind(self.load_weight_kg)
        .bind(&self.shock_force)
        .bind(&self.coupling_quality)
        .bind(&self.static_posture)
        .bind(&self.repeated_small_movements)
        .bind(&self.rapid_posture_change)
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
        .prefix("api/ergonomic-assessment/assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(update))
}
