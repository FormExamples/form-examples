//! Okr check in module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::okr_check_ins::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Okr objective id.
    pub okr_objective_id: Uuid,
    /// Checked in at.
    pub checked_in_at: DateTimeWithTimeZone,
    /// Narrative.
    #[validate(length(max = TEXT_MAX))]
    pub narrative: String,
    /// Since last changes.
    #[validate(length(max = TEXT_MAX))]
    pub since_last_changes: String,
    /// Blockers.
    #[validate(length(max = TEXT_MAX))]
    pub blockers: String,
    /// Asks.
    #[validate(length(max = TEXT_MAX))]
    pub asks: String,
    /// Confidence decile at check in.
    pub confidence_decile_at_check_in: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO okr_check_ins (okr_objective_id, checked_in_at, narrative, \
            since_last_changes, blockers, asks, confidence_decile_at_check_in) VALUES \
            ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.okr_objective_id)
        .bind(self.checked_in_at)
        .bind(&self.narrative)
        .bind(&self.since_last_changes)
        .bind(&self.blockers)
        .bind(&self.asks)
        .bind(self.confidence_decile_at_check_in)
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
            "UPDATE okr_check_ins SET okr_objective_id = $2, checked_in_at = $3, \
            narrative = $4, since_last_changes = $5, blockers = $6, asks = $7, \
            confidence_decile_at_check_in = $8, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.okr_objective_id)
        .bind(self.checked_in_at)
        .bind(&self.narrative)
        .bind(&self.since_last_changes)
        .bind(&self.blockers)
        .bind(&self.asks)
        .bind(self.confidence_decile_at_check_in)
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
    pub okr_objective_id: PatchValue<Uuid>,
    #[serde(default)]
    pub checked_in_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub narrative: PatchValue<String>,
    #[serde(default)]
    pub since_last_changes: PatchValue<String>,
    #[serde(default)]
    pub blockers: PatchValue<String>,
    #[serde(default)]
    pub asks: PatchValue<String>,
    #[serde(default)]
    pub confidence_decile_at_check_in: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            okr_objective_id: self.okr_objective_id.apply(current.okr_objective_id),
            checked_in_at: self.checked_in_at.apply(current.checked_in_at),
            narrative: self.narrative.apply(current.narrative),
            since_last_changes: self.since_last_changes.apply(current.since_last_changes),
            blockers: self.blockers.apply(current.blockers),
            asks: self.asks.apply(current.asks),
            confidence_decile_at_check_in: self.confidence_decile_at_check_in.apply(current.confidence_decile_at_check_in),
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
        .prefix("api/objectives-and-key-results-tracker/okr_check_ins/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
