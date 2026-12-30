#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::columbia_suicide_severity_rating_scale_grade_rules::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub columbia_suicide_severity_rating_scale_grade_id: Uuid,
    pub rule_id: String,
    pub dimension: String,
    pub tier: String,
    pub category: String,
    pub description: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO columbia_suicide_severity_rating_scale_grade_rules \
            (columbia_suicide_severity_rating_scale_grade_id, rule_id, dimension, tier, \
            category, description) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.columbia_suicide_severity_rating_scale_grade_id)
        .bind(&self.rule_id)
        .bind(&self.dimension)
        .bind(&self.tier)
        .bind(&self.category)
        .bind(&self.description)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE columbia_suicide_severity_rating_scale_grade_rules SET \
            columbia_suicide_severity_rating_scale_grade_id = $2, rule_id = $3, \
            dimension = $4, tier = $5, category = $6, description = $7, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.columbia_suicide_severity_rating_scale_grade_id)
        .bind(&self.rule_id)
        .bind(&self.dimension)
        .bind(&self.tier)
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
    pub columbia_suicide_severity_rating_scale_grade_id: PatchValue<Uuid>,
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub dimension: PatchValue<String>,
    #[serde(default)]
    pub tier: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            columbia_suicide_severity_rating_scale_grade_id: self.columbia_suicide_severity_rating_scale_grade_id.apply(current.columbia_suicide_severity_rating_scale_grade_id),
            rule_id: self.rule_id.apply(current.rule_id),
            dimension: self.dimension.apply(current.dimension),
            tier: self.tier.apply(current.tier),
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
        .prefix("api/columbia-suicide-severity-rating-scale/columbia_suicide_severity_rating_scale_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
