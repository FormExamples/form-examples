//! Grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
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
    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE grades SET application_id = $2, outcome = $3, redirect_to = $4, \
            result_category = $5, result_score = $6, result_notes = $7, valid_from = $8, \
            valid_until = $9, validity_years = $10, graded_at = $11, provisional = \
            COALESCE($12, provisional), missing_items = COALESCE($13, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) RETURNING *",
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
        .bind(unchanged_since)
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
    pub application_id: PatchValue<Uuid>,
    #[serde(default)]
    pub outcome: PatchValue<String>,
    #[serde(default)]
    pub redirect_to: PatchValue<String>,
    #[serde(default)]
    pub result_category: PatchValue<String>,
    #[serde(default)]
    pub result_score: PatchNullable<f64>,
    #[serde(default)]
    pub result_notes: PatchValue<String>,
    #[serde(default)]
    pub valid_from: PatchNullable<Date>,
    #[serde(default)]
    pub valid_until: PatchNullable<Date>,
    #[serde(default)]
    pub validity_years: PatchValue<i32>,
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
            application_id: self.application_id.apply(current.application_id),
            outcome: self.outcome.apply(current.outcome),
            redirect_to: self.redirect_to.apply(current.redirect_to),
            result_category: self.result_category.apply(current.result_category),
            result_score: self.result_score.apply(current.result_score),
            result_notes: self.result_notes.apply(current.result_notes),
            valid_from: self.valid_from.apply(current.valid_from),
            valid_until: self.valid_until.apply(current.valid_until),
            validity_years: self.validity_years.apply(current.validity_years),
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
    // Write only over the row that was read. If another write got there first,
    // read again and reapply, so that concurrent patches do not undo each other.
    for _ in 0..PATCH_ATTEMPTS {
        let existing = load_item(&ctx, id).await?;
        let read_at = existing.updated_at;
        let merged = patch.clone().apply_to(existing);
        merged.validate().map_err(|e| unprocessable(&e))?;
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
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
        .add("{id}", patch(merge_patch))
}
