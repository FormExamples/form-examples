//! Arc42 documentation grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::arc42_documentation_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Arc42 documentation id.
    pub arc42_documentation_id: Uuid,
    /// Computed maturity.
    #[validate(length(max = TEXT_MAX))]
    pub computed_maturity: String,
    /// Final maturity.
    #[validate(length(max = TEXT_MAX))]
    pub final_maturity: String,
    /// Override reason.
    #[validate(length(max = TEXT_MAX))]
    pub override_reason: String,
    /// Completeness section 1.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_1: String,
    /// Completeness section 2.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_2: String,
    /// Completeness section 3.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_3: String,
    /// Completeness section 4.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_4: String,
    /// Completeness section 5.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_5: String,
    /// Completeness section 6.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_6: String,
    /// Completeness section 7.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_7: String,
    /// Completeness section 8.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_8: String,
    /// Completeness section 9.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_9: String,
    /// Completeness section 10.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_10: String,
    /// Completeness section 11.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_11: String,
    /// Completeness section 12.
    #[validate(length(max = TEXT_MAX))]
    pub completeness_section_12: String,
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
            "INSERT INTO arc42_documentation_grades (arc42_documentation_id, \
            computed_maturity, final_maturity, override_reason, completeness_section_1, \
            completeness_section_2, completeness_section_3, completeness_section_4, \
            completeness_section_5, completeness_section_6, completeness_section_7, \
            completeness_section_8, completeness_section_9, completeness_section_10, \
            completeness_section_11, completeness_section_12, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, $15, $16, COALESCE($17, FALSE), COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.arc42_documentation_id)
        .bind(&self.computed_maturity)
        .bind(&self.final_maturity)
        .bind(&self.override_reason)
        .bind(&self.completeness_section_1)
        .bind(&self.completeness_section_2)
        .bind(&self.completeness_section_3)
        .bind(&self.completeness_section_4)
        .bind(&self.completeness_section_5)
        .bind(&self.completeness_section_6)
        .bind(&self.completeness_section_7)
        .bind(&self.completeness_section_8)
        .bind(&self.completeness_section_9)
        .bind(&self.completeness_section_10)
        .bind(&self.completeness_section_11)
        .bind(&self.completeness_section_12)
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
            "UPDATE arc42_documentation_grades SET arc42_documentation_id = $2, \
            computed_maturity = $3, final_maturity = $4, override_reason = $5, \
            completeness_section_1 = $6, completeness_section_2 = $7, \
            completeness_section_3 = $8, completeness_section_4 = $9, \
            completeness_section_5 = $10, completeness_section_6 = $11, \
            completeness_section_7 = $12, completeness_section_8 = $13, \
            completeness_section_9 = $14, completeness_section_10 = $15, \
            completeness_section_11 = $16, completeness_section_12 = $17, provisional = \
            COALESCE($18, provisional), missing_items = COALESCE($19, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(self.arc42_documentation_id)
        .bind(&self.computed_maturity)
        .bind(&self.final_maturity)
        .bind(&self.override_reason)
        .bind(&self.completeness_section_1)
        .bind(&self.completeness_section_2)
        .bind(&self.completeness_section_3)
        .bind(&self.completeness_section_4)
        .bind(&self.completeness_section_5)
        .bind(&self.completeness_section_6)
        .bind(&self.completeness_section_7)
        .bind(&self.completeness_section_8)
        .bind(&self.completeness_section_9)
        .bind(&self.completeness_section_10)
        .bind(&self.completeness_section_11)
        .bind(&self.completeness_section_12)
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
    pub arc42_documentation_id: PatchValue<Uuid>,
    #[serde(default)]
    pub computed_maturity: PatchValue<String>,
    #[serde(default)]
    pub final_maturity: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_1: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_2: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_3: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_4: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_5: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_6: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_7: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_8: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_9: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_10: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_11: PatchValue<String>,
    #[serde(default)]
    pub completeness_section_12: PatchValue<String>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            arc42_documentation_id: self.arc42_documentation_id.apply(current.arc42_documentation_id),
            computed_maturity: self.computed_maturity.apply(current.computed_maturity),
            final_maturity: self.final_maturity.apply(current.final_maturity),
            override_reason: self.override_reason.apply(current.override_reason),
            completeness_section_1: self.completeness_section_1.apply(current.completeness_section_1),
            completeness_section_2: self.completeness_section_2.apply(current.completeness_section_2),
            completeness_section_3: self.completeness_section_3.apply(current.completeness_section_3),
            completeness_section_4: self.completeness_section_4.apply(current.completeness_section_4),
            completeness_section_5: self.completeness_section_5.apply(current.completeness_section_5),
            completeness_section_6: self.completeness_section_6.apply(current.completeness_section_6),
            completeness_section_7: self.completeness_section_7.apply(current.completeness_section_7),
            completeness_section_8: self.completeness_section_8.apply(current.completeness_section_8),
            completeness_section_9: self.completeness_section_9.apply(current.completeness_section_9),
            completeness_section_10: self.completeness_section_10.apply(current.completeness_section_10),
            completeness_section_11: self.completeness_section_11.apply(current.completeness_section_11),
            completeness_section_12: self.completeness_section_12.apply(current.completeness_section_12),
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
        .prefix("api/arc42/arc42_documentation_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
