//! Assessment surgery item module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_surgery_items::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Surgical history id.
    pub surgical_history_id: Uuid,
    /// Procedure name.
    pub procedure_name: String,
    /// Date performed.
    #[validate(custom(function = "plausible_date"))]
    pub date_performed: Option<Date>,
    /// Surgeon.
    pub surgeon: String,
    /// Hospital.
    pub hospital: String,
    /// Outcome.
    pub outcome: String,
    /// Outcome details.
    #[validate(length(max = TEXT_MAX))]
    pub outcome_details: String,
    /// Sort order.
    pub sort_order: i32,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_surgery_items (surgical_history_id, procedure_name, \
            date_performed, surgeon, hospital, outcome, outcome_details, sort_order) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.surgical_history_id)
        .bind(&self.procedure_name)
        .bind(self.date_performed)
        .bind(&self.surgeon)
        .bind(&self.hospital)
        .bind(&self.outcome)
        .bind(&self.outcome_details)
        .bind(self.sort_order)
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
            "UPDATE assessment_surgery_items SET surgical_history_id = $2, procedure_name \
            = $3, date_performed = $4, surgeon = $5, hospital = $6, outcome = $7, \
            outcome_details = $8, sort_order = $9, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.surgical_history_id)
        .bind(&self.procedure_name)
        .bind(self.date_performed)
        .bind(&self.surgeon)
        .bind(&self.hospital)
        .bind(&self.outcome)
        .bind(&self.outcome_details)
        .bind(self.sort_order)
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
    pub surgical_history_id: PatchValue<Uuid>,
    #[serde(default)]
    pub procedure_name: PatchValue<String>,
    #[serde(default)]
    pub date_performed: PatchNullable<Date>,
    #[serde(default)]
    pub surgeon: PatchValue<String>,
    #[serde(default)]
    pub hospital: PatchValue<String>,
    #[serde(default)]
    pub outcome: PatchValue<String>,
    #[serde(default)]
    pub outcome_details: PatchValue<String>,
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            surgical_history_id: self.surgical_history_id.apply(current.surgical_history_id),
            procedure_name: self.procedure_name.apply(current.procedure_name),
            date_performed: self.date_performed.apply(current.date_performed),
            surgeon: self.surgeon.apply(current.surgeon),
            hospital: self.hospital.apply(current.hospital),
            outcome: self.outcome.apply(current.outcome),
            outcome_details: self.outcome_details.apply(current.outcome_details),
            sort_order: self.sort_order.apply(current.sort_order),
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
        .prefix("api/orthopedic-assessment/assessment_surgery_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
