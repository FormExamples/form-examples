//! Product module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::products::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Supplier ID.
    pub supplier_id: Uuid,
    /// Name.
    #[validate(length(max = TEXT_MAX))]
    pub name: String,
    /// Version.
    #[validate(length(max = TEXT_MAX))]
    pub version: String,
    /// Description.
    #[validate(length(max = TEXT_MAX))]
    pub description: String,
    /// Intended purpose.
    #[validate(length(max = TEXT_MAX))]
    pub intended_purpose: String,
    /// Product type.
    #[validate(length(max = TEXT_MAX))]
    pub product_type: String,
    /// Medical device class.
    #[validate(length(max = TEXT_MAX))]
    pub medical_device_class: String,
    /// Handles patient data.
    #[validate(length(max = TEXT_MAX))]
    pub handles_patient_data: String,
    /// Is patient facing.
    #[validate(length(max = TEXT_MAX))]
    pub is_patient_facing: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO products (supplier_id, name, version, description, \
            intended_purpose, product_type, medical_device_class, handles_patient_data, \
            is_patient_facing) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.supplier_id)
        .bind(&self.name)
        .bind(&self.version)
        .bind(&self.description)
        .bind(&self.intended_purpose)
        .bind(&self.product_type)
        .bind(&self.medical_device_class)
        .bind(&self.handles_patient_data)
        .bind(&self.is_patient_facing)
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
            "UPDATE products SET supplier_id = $2, name = $3, version = $4, description = \
            $5, intended_purpose = $6, product_type = $7, medical_device_class = $8, \
            handles_patient_data = $9, is_patient_facing = $10, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.supplier_id)
        .bind(&self.name)
        .bind(&self.version)
        .bind(&self.description)
        .bind(&self.intended_purpose)
        .bind(&self.product_type)
        .bind(&self.medical_device_class)
        .bind(&self.handles_patient_data)
        .bind(&self.is_patient_facing)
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
    pub supplier_id: PatchValue<Uuid>,
    #[serde(default)]
    pub name: PatchValue<String>,
    #[serde(default)]
    pub version: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub intended_purpose: PatchValue<String>,
    #[serde(default)]
    pub product_type: PatchValue<String>,
    #[serde(default)]
    pub medical_device_class: PatchValue<String>,
    #[serde(default)]
    pub handles_patient_data: PatchValue<String>,
    #[serde(default)]
    pub is_patient_facing: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            supplier_id: self.supplier_id.apply(current.supplier_id),
            name: self.name.apply(current.name),
            version: self.version.apply(current.version),
            description: self.description.apply(current.description),
            intended_purpose: self.intended_purpose.apply(current.intended_purpose),
            product_type: self.product_type.apply(current.product_type),
            medical_device_class: self.medical_device_class.apply(current.medical_device_class),
            handles_patient_data: self.handles_patient_data.apply(current.handles_patient_data),
            is_patient_facing: self.is_patient_facing.apply(current.is_patient_facing),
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
        .prefix("api/uk-nhs-digital-technology-assessment-criteria/products/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
