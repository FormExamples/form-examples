//! Medical operation note implant controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_operation_note_implants::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Parameters accepted when creating or updating a medical operation note implant record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Category.
    pub category: String,
    /// Name.
    pub name: String,
    /// Size or gauge.
    pub size_or_gauge: String,
    /// Quantity.
    pub quantity: i32,
    /// Manufacturer.
    pub manufacturer: String,
    /// Lot number.
    pub lot_number: String,
    /// Serial number.
    pub serial_number: String,
    /// Batch number.
    pub batch_number: String,
    /// Expiry date.
    #[validate(custom(function = "plausible_date"))]
    pub expiry_date: Option<Date>,
    /// Udi di.
    pub udi_di: String,
    /// Implant site.
    pub implant_site: String,
    /// Registry required.
    pub registry_required: String,
    /// Registry submitted.
    pub registry_submitted: String,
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
            "INSERT INTO medical_operation_note_implants (category, name, size_or_gauge, \
            quantity, manufacturer, lot_number, serial_number, batch_number, expiry_date, \
            udi_di, implant_site, registry_required, registry_submitted, notes, \
            medical_operation_note_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.category)
        .bind(&self.name)
        .bind(&self.size_or_gauge)
        .bind(self.quantity)
        .bind(&self.manufacturer)
        .bind(&self.lot_number)
        .bind(&self.serial_number)
        .bind(&self.batch_number)
        .bind(self.expiry_date)
        .bind(&self.udi_di)
        .bind(&self.implant_site)
        .bind(&self.registry_required)
        .bind(&self.registry_submitted)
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
            "UPDATE medical_operation_note_implants SET category = $2, name = $3, \
            size_or_gauge = $4, quantity = $5, manufacturer = $6, lot_number = $7, \
            serial_number = $8, batch_number = $9, expiry_date = $10, udi_di = $11, \
            implant_site = $12, registry_required = $13, registry_submitted = $14, notes \
            = $15, medical_operation_note_id = $16, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.category)
        .bind(&self.name)
        .bind(&self.size_or_gauge)
        .bind(self.quantity)
        .bind(&self.manufacturer)
        .bind(&self.lot_number)
        .bind(&self.serial_number)
        .bind(&self.batch_number)
        .bind(self.expiry_date)
        .bind(&self.udi_di)
        .bind(&self.implant_site)
        .bind(&self.registry_required)
        .bind(&self.registry_submitted)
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

/// List every medical operation note implant record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new medical operation note implant record.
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
    /// Category.
    #[serde(default)]
    pub category: PatchValue<String>,
    /// Name.
    #[serde(default)]
    pub name: PatchValue<String>,
    /// Size or gauge.
    #[serde(default)]
    pub size_or_gauge: PatchValue<String>,
    /// Quantity.
    #[serde(default)]
    pub quantity: PatchValue<i32>,
    /// Manufacturer.
    #[serde(default)]
    pub manufacturer: PatchValue<String>,
    /// Lot number.
    #[serde(default)]
    pub lot_number: PatchValue<String>,
    /// Serial number.
    #[serde(default)]
    pub serial_number: PatchValue<String>,
    /// Batch number.
    #[serde(default)]
    pub batch_number: PatchValue<String>,
    /// Expiry date.
    #[serde(default)]
    pub expiry_date: PatchNullable<Date>,
    /// Udi di.
    #[serde(default)]
    pub udi_di: PatchValue<String>,
    /// Implant site.
    #[serde(default)]
    pub implant_site: PatchValue<String>,
    /// Registry required.
    #[serde(default)]
    pub registry_required: PatchValue<String>,
    /// Registry submitted.
    #[serde(default)]
    pub registry_submitted: PatchValue<String>,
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
            category: self.category.apply(current.category),
            name: self.name.apply(current.name),
            size_or_gauge: self.size_or_gauge.apply(current.size_or_gauge),
            quantity: self.quantity.apply(current.quantity),
            manufacturer: self.manufacturer.apply(current.manufacturer),
            lot_number: self.lot_number.apply(current.lot_number),
            serial_number: self.serial_number.apply(current.serial_number),
            batch_number: self.batch_number.apply(current.batch_number),
            expiry_date: self.expiry_date.apply(current.expiry_date),
            udi_di: self.udi_di.apply(current.udi_di),
            implant_site: self.implant_site.apply(current.implant_site),
            registry_required: self.registry_required.apply(current.registry_required),
            registry_submitted: self.registry_submitted.apply(current.registry_submitted),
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

/// Update the medical operation note implant record identified by `id`.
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

/// Remove the medical operation note implant record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single medical operation note implant record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the medical operation note implants resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-operation-note/medical_operation_note_implants/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
