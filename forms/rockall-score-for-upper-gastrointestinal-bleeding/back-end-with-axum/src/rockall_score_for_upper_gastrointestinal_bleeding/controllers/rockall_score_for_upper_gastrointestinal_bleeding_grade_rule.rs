#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::rockall_score_for_upper_gastrointestinal_bleeding_grade_rules::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub rockall_score_for_upper_gastrointestinal_bleeding_grade_id: Uuid,
    pub rule_id: String,
    pub parameter: String,
    pub points: Option<i32>,
    pub category: String,
    pub description: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO rockall_score_for_upper_gastrointestinal_bleeding_grade_rules \
            (rockall_score_for_upper_gastrointestinal_bleeding_grade_id, rule_id, \
            parameter, points, category, description) VALUES ($1, $2, $3, $4, $5, $6) \
            RETURNING *",
        )
        .bind(self.rockall_score_for_upper_gastrointestinal_bleeding_grade_id)
        .bind(&self.rule_id)
        .bind(&self.parameter)
        .bind(self.points)
        .bind(&self.category)
        .bind(&self.description)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE rockall_score_for_upper_gastrointestinal_bleeding_grade_rules SET \
            rockall_score_for_upper_gastrointestinal_bleeding_grade_id = $2, rule_id = \
            $3, parameter = $4, points = $5, category = $6, description = $7, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.rockall_score_for_upper_gastrointestinal_bleeding_grade_id)
        .bind(&self.rule_id)
        .bind(&self.parameter)
        .bind(self.points)
        .bind(&self.category)
        .bind(&self.description)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub rockall_score_for_upper_gastrointestinal_bleeding_grade_id: PatchValue<Uuid>,
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub parameter: PatchValue<String>,
    #[serde(default)]
    pub points: PatchNullable<i32>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            rockall_score_for_upper_gastrointestinal_bleeding_grade_id: self.rockall_score_for_upper_gastrointestinal_bleeding_grade_id.apply(current.rockall_score_for_upper_gastrointestinal_bleeding_grade_id),
            rule_id: self.rule_id.apply(current.rule_id),
            parameter: self.parameter.apply(current.parameter),
            points: self.points.apply(current.points),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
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

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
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
        .prefix("api/rockall-score-for-upper-gastrointestinal-bleeding/rockall_score_for_upper_gastrointestinal_bleeding_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
