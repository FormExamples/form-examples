//! Pre operative assessment by clinician grade rule module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pre_operative_assessment_by_clinician_grade_rules::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Rule id.
    pub rule_id: String,
    /// Instrument.
    pub instrument: String,
    /// Grade.
    pub grade: String,
    /// Category.
    pub category: String,
    /// Description.
    pub description: String,
    /// Grade id.
    pub grade_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pre_operative_assessment_by_clinician_grade_rules (rule_id, \
            instrument, grade, category, description, grade_id) VALUES ($1, $2, $3, $4, \
            $5, $6) RETURNING *",
        )
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(&self.grade)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.grade_id)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE pre_operative_assessment_by_clinician_grade_rules SET rule_id = $2, \
            instrument = $3, grade = $4, category = $5, description = $6, grade_id = $7, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(&self.grade)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.grade_id)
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
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub instrument: PatchValue<String>,
    #[serde(default)]
    pub grade: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub grade_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            rule_id: self.rule_id.apply(current.rule_id),
            instrument: self.instrument.apply(current.instrument),
            grade: self.grade.apply(current.grade),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            grade_id: self.grade_id.apply(current.grade_id),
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
        .prefix("api/pre-operative-assessment-by-clinician/pre_operative_assessment_by_clinician_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
