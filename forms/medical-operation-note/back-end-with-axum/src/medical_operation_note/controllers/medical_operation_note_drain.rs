//! Medical operation note drain controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_operation_note_drains::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Parameters accepted when creating or updating a medical operation note drain record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Device type.
    pub device_type: String,
    /// Name.
    pub name: String,
    /// Site.
    pub site: String,
    /// Size or gauge.
    pub size_or_gauge: String,
    /// Output target.
    pub output_target: String,
    /// Removal plan.
    pub removal_plan: String,
    /// Removal by date.
    #[validate(custom(function = "plausible_date"))]
    pub removal_by_date: Option<Date>,
    /// Quantity.
    pub quantity: i32,
    /// Notes.
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
    /// Medical operation note ID.
    pub medical_operation_note_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_operation_note_drains (device_type, name, site, \
            size_or_gauge, output_target, removal_plan, removal_by_date, quantity, notes, \
            medical_operation_note_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) \
            RETURNING *",
        )
        .bind(&self.device_type)
        .bind(&self.name)
        .bind(&self.site)
        .bind(&self.size_or_gauge)
        .bind(&self.output_target)
        .bind(&self.removal_plan)
        .bind(self.removal_by_date)
        .bind(self.quantity)
        .bind(&self.notes)
        .bind(self.medical_operation_note_id)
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
            "UPDATE medical_operation_note_drains SET device_type = $2, name = $3, site = \
            $4, size_or_gauge = $5, output_target = $6, removal_plan = $7, \
            removal_by_date = $8, quantity = $9, notes = $10, medical_operation_note_id \
            = $11, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(&self.device_type)
        .bind(&self.name)
        .bind(&self.site)
        .bind(&self.size_or_gauge)
        .bind(&self.output_target)
        .bind(&self.removal_plan)
        .bind(self.removal_by_date)
        .bind(self.quantity)
        .bind(&self.notes)
        .bind(self.medical_operation_note_id)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every medical operation note drain record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new medical operation note drain record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Device type.
    #[serde(default)]
    pub device_type: PatchValue<String>,
    /// Name.
    #[serde(default)]
    pub name: PatchValue<String>,
    /// Site.
    #[serde(default)]
    pub site: PatchValue<String>,
    /// Size or gauge.
    #[serde(default)]
    pub size_or_gauge: PatchValue<String>,
    /// Output target.
    #[serde(default)]
    pub output_target: PatchValue<String>,
    /// Removal plan.
    #[serde(default)]
    pub removal_plan: PatchValue<String>,
    /// Removal by date.
    #[serde(default)]
    pub removal_by_date: PatchNullable<Date>,
    /// Quantity.
    #[serde(default)]
    pub quantity: PatchValue<i32>,
    /// Notes.
    #[serde(default)]
    pub notes: PatchValue<String>,
    /// Medical operation note ID.
    #[serde(default)]
    pub medical_operation_note_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            device_type: self.device_type.apply(current.device_type),
            name: self.name.apply(current.name),
            site: self.site.apply(current.site),
            size_or_gauge: self.size_or_gauge.apply(current.size_or_gauge),
            output_target: self.output_target.apply(current.output_target),
            removal_plan: self.removal_plan.apply(current.removal_plan),
            removal_by_date: self.removal_by_date.apply(current.removal_by_date),
            quantity: self.quantity.apply(current.quantity),
            notes: self.notes.apply(current.notes),
            medical_operation_note_id: self.medical_operation_note_id.apply(current.medical_operation_note_id),
        }
    }
}

/// Merge patch.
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

/// Update the medical operation note drain record identified by `id`.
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

/// Remove the medical operation note drain record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single medical operation note drain record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the medical operation note drains resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-operation-note/medical_operation_note_drains/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
