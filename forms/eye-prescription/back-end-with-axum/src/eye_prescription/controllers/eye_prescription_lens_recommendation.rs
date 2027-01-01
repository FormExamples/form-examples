//! Eye prescription lens recommendation module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_prescription_lens_recommendations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Eye prescription id.
    pub eye_prescription_id: Uuid,
    /// Lens type.
    pub lens_type: String,
    /// Material.
    pub material: String,
    /// Refractive index.
    #[validate(range(min = -9.999, max = 9.999))]
    pub refractive_index: Option<f64>,
    /// Aspheric.
    pub aspheric: bool,
    /// Coating anti reflective.
    pub coating_anti_reflective: bool,
    /// Coating scratch resistant.
    pub coating_scratch_resistant: bool,
    /// Coating hydrophobic.
    pub coating_hydrophobic: bool,
    /// Coating blue light.
    pub coating_blue_light: bool,
    /// Coating photochromic.
    pub coating_photochromic: bool,
    /// Coating polarised.
    pub coating_polarised: bool,
    /// Coating uv 400.
    pub coating_uv_400: bool,
    /// Tint description.
    pub tint_description: String,
    /// Tint percent.
    pub tint_percent: Option<i32>,
    /// Dispenser notes.
    #[validate(length(max = TEXT_MAX))]
    pub dispenser_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eye_prescription_lens_recommendations (eye_prescription_id, \
            lens_type, material, refractive_index, aspheric, coating_anti_reflective, \
            coating_scratch_resistant, coating_hydrophobic, coating_blue_light, \
            coating_photochromic, coating_polarised, coating_uv_400, tint_description, \
            tint_percent, dispenser_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(self.eye_prescription_id)
        .bind(&self.lens_type)
        .bind(&self.material)
        .bind(self.refractive_index)
        .bind(self.aspheric)
        .bind(self.coating_anti_reflective)
        .bind(self.coating_scratch_resistant)
        .bind(self.coating_hydrophobic)
        .bind(self.coating_blue_light)
        .bind(self.coating_photochromic)
        .bind(self.coating_polarised)
        .bind(self.coating_uv_400)
        .bind(&self.tint_description)
        .bind(self.tint_percent)
        .bind(&self.dispenser_notes)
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
            "UPDATE eye_prescription_lens_recommendations SET eye_prescription_id = $2, \
            lens_type = $3, material = $4, refractive_index = $5, aspheric = $6, \
            coating_anti_reflective = $7, coating_scratch_resistant = $8, \
            coating_hydrophobic = $9, coating_blue_light = $10, coating_photochromic = \
            $11, coating_polarised = $12, coating_uv_400 = $13, tint_description = $14, \
            tint_percent = $15, dispenser_notes = $16, updated_at = now() WHERE id = $1 \
            AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.eye_prescription_id)
        .bind(&self.lens_type)
        .bind(&self.material)
        .bind(self.refractive_index)
        .bind(self.aspheric)
        .bind(self.coating_anti_reflective)
        .bind(self.coating_scratch_resistant)
        .bind(self.coating_hydrophobic)
        .bind(self.coating_blue_light)
        .bind(self.coating_photochromic)
        .bind(self.coating_polarised)
        .bind(self.coating_uv_400)
        .bind(&self.tint_description)
        .bind(self.tint_percent)
        .bind(&self.dispenser_notes)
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
    pub eye_prescription_id: PatchValue<Uuid>,
    #[serde(default)]
    pub lens_type: PatchValue<String>,
    #[serde(default)]
    pub material: PatchValue<String>,
    #[serde(default)]
    pub refractive_index: PatchNullable<f64>,
    #[serde(default)]
    pub aspheric: PatchValue<bool>,
    #[serde(default)]
    pub coating_anti_reflective: PatchValue<bool>,
    #[serde(default)]
    pub coating_scratch_resistant: PatchValue<bool>,
    #[serde(default)]
    pub coating_hydrophobic: PatchValue<bool>,
    #[serde(default)]
    pub coating_blue_light: PatchValue<bool>,
    #[serde(default)]
    pub coating_photochromic: PatchValue<bool>,
    #[serde(default)]
    pub coating_polarised: PatchValue<bool>,
    #[serde(default)]
    pub coating_uv_400: PatchValue<bool>,
    #[serde(default)]
    pub tint_description: PatchValue<String>,
    #[serde(default)]
    pub tint_percent: PatchNullable<i32>,
    #[serde(default)]
    pub dispenser_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            eye_prescription_id: self.eye_prescription_id.apply(current.eye_prescription_id),
            lens_type: self.lens_type.apply(current.lens_type),
            material: self.material.apply(current.material),
            refractive_index: self.refractive_index.apply(current.refractive_index),
            aspheric: self.aspheric.apply(current.aspheric),
            coating_anti_reflective: self.coating_anti_reflective.apply(current.coating_anti_reflective),
            coating_scratch_resistant: self.coating_scratch_resistant.apply(current.coating_scratch_resistant),
            coating_hydrophobic: self.coating_hydrophobic.apply(current.coating_hydrophobic),
            coating_blue_light: self.coating_blue_light.apply(current.coating_blue_light),
            coating_photochromic: self.coating_photochromic.apply(current.coating_photochromic),
            coating_polarised: self.coating_polarised.apply(current.coating_polarised),
            coating_uv_400: self.coating_uv_400.apply(current.coating_uv_400),
            tint_description: self.tint_description.apply(current.tint_description),
            tint_percent: self.tint_percent.apply(current.tint_percent),
            dispenser_notes: self.dispenser_notes.apply(current.dispenser_notes),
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
        .prefix("api/eye-prescription/eye_prescription_lens_recommendations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
