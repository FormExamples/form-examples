//! United kingdom last will and testament grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_kingdom_last_will_and_testament_grades::Model;
use crate::support::validation::{unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// United kingdom last will and testament id.
    pub united_kingdom_last_will_and_testament_id: Uuid,
    /// Validity class.
    pub validity_class: String,
    /// Shares total percent.
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub shares_total_percent: Option<f64>,
    /// Witness count.
    pub witness_count: Option<i32>,
    /// Formality risk.
    pub formality_risk: String,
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
            "INSERT INTO united_kingdom_last_will_and_testament_grades \
            (united_kingdom_last_will_and_testament_id, validity_class, \
            shares_total_percent, witness_count, formality_risk, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, FALSE), \
            COALESCE($8, '[]')) RETURNING *",
        )
        .bind(self.united_kingdom_last_will_and_testament_id)
        .bind(&self.validity_class)
        .bind(self.shares_total_percent)
        .bind(self.witness_count)
        .bind(&self.formality_risk)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE united_kingdom_last_will_and_testament_grades SET \
            united_kingdom_last_will_and_testament_id = $2, validity_class = $3, \
            shares_total_percent = $4, witness_count = $5, formality_risk = $6, \
            graded_at = $7, provisional = COALESCE($8, provisional), missing_items = \
            COALESCE($9, missing_items), updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.united_kingdom_last_will_and_testament_id)
        .bind(&self.validity_class)
        .bind(self.shares_total_percent)
        .bind(self.witness_count)
        .bind(&self.formality_risk)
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

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub united_kingdom_last_will_and_testament_id: PatchValue<Uuid>,
    #[serde(default)]
    pub validity_class: PatchValue<String>,
    #[serde(default)]
    pub shares_total_percent: PatchNullable<f64>,
    #[serde(default)]
    pub witness_count: PatchNullable<i32>,
    #[serde(default)]
    pub formality_risk: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            united_kingdom_last_will_and_testament_id: self.united_kingdom_last_will_and_testament_id.apply(current.united_kingdom_last_will_and_testament_id),
            validity_class: self.validity_class.apply(current.validity_class),
            shares_total_percent: self.shares_total_percent.apply(current.shares_total_percent),
            witness_count: self.witness_count.apply(current.witness_count),
            formality_risk: self.formality_risk.apply(current.formality_risk),
            graded_at: self.graded_at.apply(current.graded_at),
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
        .prefix("api/united-kingdom-last-will-and-testament/united_kingdom_last_will_and_testament_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
