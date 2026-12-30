//! Grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Gaf score.
    pub gaf_score: Option<i32>,
    /// Gaf category.
    pub gaf_category: String,
    /// Symptom severity.
    pub symptom_severity: String,
    /// Functional impairment.
    pub functional_impairment: String,
    /// Risk classification.
    pub risk_classification: String,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Gaf rationale.
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub gaf_rationale: Option<String>,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO grades (assessment_id, gaf_score, gaf_category, \
            symptom_severity, functional_impairment, risk_classification, graded_at, \
            gaf_rationale, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, COALESCE($8, ''), COALESCE($9, FALSE), COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.gaf_score)
        .bind(&self.gaf_category)
        .bind(&self.symptom_severity)
        .bind(&self.functional_impairment)
        .bind(&self.risk_classification)
        .bind(self.graded_at)
        .bind(&self.gaf_rationale)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE grades SET assessment_id = $2, gaf_score = $3, gaf_category = $4, \
            symptom_severity = $5, functional_impairment = $6, risk_classification = $7, \
            graded_at = $8, gaf_rationale = COALESCE($9, gaf_rationale), provisional = \
            COALESCE($10, provisional), missing_items = COALESCE($11, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.gaf_score)
        .bind(&self.gaf_category)
        .bind(&self.symptom_severity)
        .bind(&self.functional_impairment)
        .bind(&self.risk_classification)
        .bind(self.graded_at)
        .bind(&self.gaf_rationale)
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
        .prefix("api/psychiatry-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(update))
}
