//! Assessment strength test item module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_strength_test_items::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Strength testing id.
    pub strength_testing_id: Uuid,
    /// Muscle group.
    pub muscle_group: String,
    /// Movement.
    pub movement: String,
    /// Mrc grade.
    pub mrc_grade: Option<i32>,
    /// Pain on testing.
    pub pain_on_testing: String,
    /// Sort order.
    pub sort_order: i32,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_strength_test_items (strength_testing_id, \
            muscle_group, movement, mrc_grade, pain_on_testing, sort_order) VALUES ($1, \
            $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.strength_testing_id)
        .bind(&self.muscle_group)
        .bind(&self.movement)
        .bind(self.mrc_grade)
        .bind(&self.pain_on_testing)
        .bind(self.sort_order)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE assessment_strength_test_items SET strength_testing_id = $2, \
            muscle_group = $3, movement = $4, mrc_grade = $5, pain_on_testing = $6, \
            sort_order = $7, updated_at = now() WHERE id = $1 AND deleted_at IS NULL \
            RETURNING *",
        )
        .bind(id)
        .bind(self.strength_testing_id)
        .bind(&self.muscle_group)
        .bind(&self.movement)
        .bind(self.mrc_grade)
        .bind(&self.pain_on_testing)
        .bind(self.sort_order)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub strength_testing_id: PatchValue<Uuid>,
    #[serde(default)]
    pub muscle_group: PatchValue<String>,
    #[serde(default)]
    pub movement: PatchValue<String>,
    #[serde(default)]
    pub mrc_grade: PatchNullable<i32>,
    #[serde(default)]
    pub pain_on_testing: PatchValue<String>,
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            strength_testing_id: self.strength_testing_id.apply(current.strength_testing_id),
            muscle_group: self.muscle_group.apply(current.muscle_group),
            movement: self.movement.apply(current.movement),
            mrc_grade: self.mrc_grade.apply(current.mrc_grade),
            pain_on_testing: self.pain_on_testing.apply(current.pain_on_testing),
            sort_order: self.sort_order.apply(current.sort_order),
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
    let item = merged.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    let item = params.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/orthopedic-assessment/assessment_strength_test_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
