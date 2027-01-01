//! Okr key result module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::okr_key_results::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Okr objective id.
    pub okr_objective_id: Uuid,
    /// Position.
    pub position: i32,
    /// Title.
    #[validate(length(max = TEXT_MAX))]
    pub title: String,
    /// Kr type.
    #[validate(length(max = TEXT_MAX))]
    pub kr_type: String,
    /// Unit.
    #[validate(length(max = TEXT_MAX))]
    pub unit: String,
    /// Start value.
    #[validate(range(min = -9999999999999999.9999, max = 9999999999999999.9999))]
    pub start_value: Option<f64>,
    /// Current value.
    #[validate(range(min = -9999999999999999.9999, max = 9999999999999999.9999))]
    pub current_value: Option<f64>,
    /// Target value.
    #[validate(range(min = -9999999999999999.9999, max = 9999999999999999.9999))]
    pub target_value: Option<f64>,
    /// Milestones json.
    pub milestones_json: Option<serde_json::Value>,
    /// Binary done.
    pub binary_done: Option<bool>,
    /// Owner name.
    #[validate(length(max = TEXT_MAX))]
    pub owner_name: String,
    /// Due date.
    #[validate(custom(function = "plausible_date"))]
    pub due_date: Option<Date>,
    /// Progress fraction.
    #[validate(range(min = -99.9999, max = 99.9999))]
    pub progress_fraction: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO okr_key_results (okr_objective_id, position, title, kr_type, \
            unit, start_value, current_value, target_value, milestones_json, \
            binary_done, owner_name, due_date, progress_fraction) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.okr_objective_id)
        .bind(self.position)
        .bind(&self.title)
        .bind(&self.kr_type)
        .bind(&self.unit)
        .bind(self.start_value)
        .bind(self.current_value)
        .bind(self.target_value)
        .bind(&self.milestones_json)
        .bind(self.binary_done)
        .bind(&self.owner_name)
        .bind(self.due_date)
        .bind(self.progress_fraction)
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
            "UPDATE okr_key_results SET okr_objective_id = $2, position = $3, title = $4, \
            kr_type = $5, unit = $6, start_value = $7, current_value = $8, target_value \
            = $9, milestones_json = $10, binary_done = $11, owner_name = $12, due_date = \
            $13, progress_fraction = $14, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.okr_objective_id)
        .bind(self.position)
        .bind(&self.title)
        .bind(&self.kr_type)
        .bind(&self.unit)
        .bind(self.start_value)
        .bind(self.current_value)
        .bind(self.target_value)
        .bind(&self.milestones_json)
        .bind(self.binary_done)
        .bind(&self.owner_name)
        .bind(self.due_date)
        .bind(self.progress_fraction)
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
    pub position: PatchValue<i32>,
    #[serde(default)]
    pub title: PatchValue<String>,
    #[serde(default)]
    pub kr_type: PatchValue<String>,
    #[serde(default)]
    pub unit: PatchValue<String>,
    #[serde(default)]
    pub start_value: PatchNullable<f64>,
    #[serde(default)]
    pub current_value: PatchNullable<f64>,
    #[serde(default)]
    pub target_value: PatchNullable<f64>,
    #[serde(default)]
    pub milestones_json: PatchNullable<serde_json::Value>,
    #[serde(default)]
    pub binary_done: PatchNullable<bool>,
    #[serde(default)]
    pub owner_name: PatchValue<String>,
    #[serde(default)]
    pub due_date: PatchNullable<Date>,
    #[serde(default)]
    pub progress_fraction: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            okr_objective_id: self.okr_objective_id.apply(current.okr_objective_id),
            position: self.position.apply(current.position),
            title: self.title.apply(current.title),
            kr_type: self.kr_type.apply(current.kr_type),
            unit: self.unit.apply(current.unit),
            start_value: self.start_value.apply(current.start_value),
            current_value: self.current_value.apply(current.current_value),
            target_value: self.target_value.apply(current.target_value),
            milestones_json: self.milestones_json.apply(current.milestones_json),
            binary_done: self.binary_done.apply(current.binary_done),
            owner_name: self.owner_name.apply(current.owner_name),
            due_date: self.due_date.apply(current.due_date),
            progress_fraction: self.progress_fraction.apply(current.progress_fraction),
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
        .prefix("api/objectives-and-key-results-tracker/okr_key_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
