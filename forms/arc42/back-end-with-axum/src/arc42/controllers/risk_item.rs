//! Risk item module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::risk_items::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Arc42 documentation id.
    pub arc42_documentation_id: Uuid,
    /// Ordinal.
    pub ordinal: i32,
    /// Kind.
    #[validate(length(max = TEXT_MAX))]
    pub kind: String,
    /// Name.
    #[validate(length(max = TEXT_MAX))]
    pub name: String,
    /// Probability.
    #[validate(length(max = TEXT_MAX))]
    pub probability: String,
    /// Impact.
    #[validate(length(max = TEXT_MAX))]
    pub impact: String,
    /// Mitigation.
    #[validate(length(max = TEXT_MAX))]
    pub mitigation: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO risk_items (arc42_documentation_id, ordinal, kind, name, \
            probability, impact, mitigation) VALUES ($1, $2, $3, $4, $5, $6, $7) \
            RETURNING *",
        )
        .bind(self.arc42_documentation_id)
        .bind(self.ordinal)
        .bind(&self.kind)
        .bind(&self.name)
        .bind(&self.probability)
        .bind(&self.impact)
        .bind(&self.mitigation)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE risk_items SET arc42_documentation_id = $2, ordinal = $3, kind = $4, \
            name = $5, probability = $6, impact = $7, mitigation = $8, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.arc42_documentation_id)
        .bind(self.ordinal)
        .bind(&self.kind)
        .bind(&self.name)
        .bind(&self.probability)
        .bind(&self.impact)
        .bind(&self.mitigation)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub arc42_documentation_id: PatchValue<Uuid>,
    #[serde(default)]
    pub ordinal: PatchValue<i32>,
    #[serde(default)]
    pub kind: PatchValue<String>,
    #[serde(default)]
    pub name: PatchValue<String>,
    #[serde(default)]
    pub probability: PatchValue<String>,
    #[serde(default)]
    pub impact: PatchValue<String>,
    #[serde(default)]
    pub mitigation: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            arc42_documentation_id: self.arc42_documentation_id.apply(current.arc42_documentation_id),
            ordinal: self.ordinal.apply(current.ordinal),
            kind: self.kind.apply(current.kind),
            name: self.name.apply(current.name),
            probability: self.probability.apply(current.probability),
            impact: self.impact.apply(current.impact),
            mitigation: self.mitigation.apply(current.mitigation),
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

/// Update.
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
        .prefix("api/arc42/risk_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
