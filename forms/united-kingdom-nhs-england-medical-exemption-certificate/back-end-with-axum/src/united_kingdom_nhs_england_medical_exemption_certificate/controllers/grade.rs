//! Grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Application id.
    pub application_id: Uuid,
    /// Outcome.
    #[validate(length(max = TEXT_MAX))]
    pub outcome: String,
    /// Redirect to.
    #[validate(length(max = TEXT_MAX))]
    pub redirect_to: String,
    /// Result category.
    #[validate(length(max = TEXT_MAX))]
    pub result_category: String,
    /// Result score.
    #[validate(range(min = -999.99, max = 999.99))]
    pub result_score: Option<f64>,
    /// Result notes.
    #[validate(length(max = TEXT_MAX))]
    pub result_notes: String,
    /// Valid from.
    #[validate(custom(function = "plausible_date"))]
    pub valid_from: Option<Date>,
    /// Valid until.
    #[validate(custom(function = "plausible_date"))]
    pub valid_until: Option<Date>,
    /// Validity years.
    pub validity_years: i32,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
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
            "INSERT INTO grades (application_id, outcome, redirect_to, result_category, \
            result_score, result_notes, valid_from, valid_until, validity_years, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, COALESCE($11, FALSE), COALESCE($12, '[]')) RETURNING *",
        )
        .bind(self.application_id)
        .bind(&self.outcome)
        .bind(&self.redirect_to)
        .bind(&self.result_category)
        .bind(self.result_score)
        .bind(&self.result_notes)
        .bind(self.valid_from)
        .bind(self.valid_until)
        .bind(self.validity_years)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE grades SET application_id = $2, outcome = $3, redirect_to = $4, \
            result_category = $5, result_score = $6, result_notes = $7, valid_from = $8, \
            valid_until = $9, validity_years = $10, graded_at = $11, provisional = \
            COALESCE($12, provisional), missing_items = COALESCE($13, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.application_id)
        .bind(&self.outcome)
        .bind(&self.redirect_to)
        .bind(&self.result_category)
        .bind(self.result_score)
        .bind(&self.result_notes)
        .bind(self.valid_from)
        .bind(self.valid_until)
        .bind(self.validity_years)
        .bind(self.graded_at)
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
        .prefix("api/united-kingdom-nhs-england-medical-exemption-certificate/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(update))
}
