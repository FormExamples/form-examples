//! Lpa preferences and instructions module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpa_preferences_and_instructions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Lpa id.
    pub lpa_id: Uuid,
    /// Preferences overflow text.
    #[validate(length(max = TEXT_MAX))]
    pub preferences_overflow_text: String,
    /// Instructions overflow text.
    #[validate(length(max = TEXT_MAX))]
    pub instructions_overflow_text: String,
    /// Decisions jointly overflow text.
    #[validate(length(max = TEXT_MAX))]
    pub decisions_jointly_overflow_text: String,
    /// Replacement step in overflow text.
    #[validate(length(max = TEXT_MAX))]
    pub replacement_step_in_overflow_text: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpa_preferences_and_instructions (lpa_id, \
            preferences_overflow_text, instructions_overflow_text, \
            decisions_jointly_overflow_text, replacement_step_in_overflow_text) VALUES \
            ($1, $2, $3, $4, $5) RETURNING *",
        )
        .bind(self.lpa_id)
        .bind(&self.preferences_overflow_text)
        .bind(&self.instructions_overflow_text)
        .bind(&self.decisions_jointly_overflow_text)
        .bind(&self.replacement_step_in_overflow_text)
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
            "UPDATE lpa_preferences_and_instructions SET lpa_id = $2, \
            preferences_overflow_text = $3, instructions_overflow_text = $4, \
            decisions_jointly_overflow_text = $5, replacement_step_in_overflow_text = \
            $6, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) RETURNING *",
        )
        .bind(id)
        .bind(self.lpa_id)
        .bind(&self.preferences_overflow_text)
        .bind(&self.instructions_overflow_text)
        .bind(&self.decisions_jointly_overflow_text)
        .bind(&self.replacement_step_in_overflow_text)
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
    pub lpa_id: PatchValue<Uuid>,
    #[serde(default)]
    pub preferences_overflow_text: PatchValue<String>,
    #[serde(default)]
    pub instructions_overflow_text: PatchValue<String>,
    #[serde(default)]
    pub decisions_jointly_overflow_text: PatchValue<String>,
    #[serde(default)]
    pub replacement_step_in_overflow_text: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            lpa_id: self.lpa_id.apply(current.lpa_id),
            preferences_overflow_text: self.preferences_overflow_text.apply(current.preferences_overflow_text),
            instructions_overflow_text: self.instructions_overflow_text.apply(current.instructions_overflow_text),
            decisions_jointly_overflow_text: self.decisions_jointly_overflow_text.apply(current.decisions_jointly_overflow_text),
            replacement_step_in_overflow_text: self.replacement_step_in_overflow_text.apply(current.replacement_step_in_overflow_text),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/lpa_preferences_and_instructions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
