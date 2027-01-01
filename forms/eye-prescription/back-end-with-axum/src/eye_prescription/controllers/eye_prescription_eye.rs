//! Eye prescription eye module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::eye_prescription_eyes::Model;
use crate::support::validation::{unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Eye prescription id.
    pub eye_prescription_id: Uuid,
    /// Eye.
    pub eye: String,
    /// Sphere diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub sphere_diopters: Option<f64>,
    /// Cylinder diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub cylinder_diopters: Option<f64>,
    /// Axis degrees.
    pub axis_degrees: Option<i32>,
    /// Addition diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub addition_diopters: Option<f64>,
    /// Intermediate addition diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub intermediate_addition_diopters: Option<f64>,
    /// Prism horizontal diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub prism_horizontal_diopters: f64,
    /// Base horizontal.
    pub base_horizontal: String,
    /// Prism vertical diopters.
    #[validate(range(min = -999.99, max = 999.99))]
    pub prism_vertical_diopters: f64,
    /// Base vertical.
    pub base_vertical: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO eye_prescription_eyes (eye_prescription_id, eye, \
            sphere_diopters, cylinder_diopters, axis_degrees, addition_diopters, \
            intermediate_addition_diopters, prism_horizontal_diopters, base_horizontal, \
            prism_vertical_diopters, base_vertical) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11) RETURNING *",
        )
        .bind(self.eye_prescription_id)
        .bind(&self.eye)
        .bind(self.sphere_diopters)
        .bind(self.cylinder_diopters)
        .bind(self.axis_degrees)
        .bind(self.addition_diopters)
        .bind(self.intermediate_addition_diopters)
        .bind(self.prism_horizontal_diopters)
        .bind(&self.base_horizontal)
        .bind(self.prism_vertical_diopters)
        .bind(&self.base_vertical)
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
            "UPDATE eye_prescription_eyes SET eye_prescription_id = $2, eye = $3, \
            sphere_diopters = $4, cylinder_diopters = $5, axis_degrees = $6, \
            addition_diopters = $7, intermediate_addition_diopters = $8, \
            prism_horizontal_diopters = $9, base_horizontal = $10, \
            prism_vertical_diopters = $11, base_vertical = $12, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.eye_prescription_id)
        .bind(&self.eye)
        .bind(self.sphere_diopters)
        .bind(self.cylinder_diopters)
        .bind(self.axis_degrees)
        .bind(self.addition_diopters)
        .bind(self.intermediate_addition_diopters)
        .bind(self.prism_horizontal_diopters)
        .bind(&self.base_horizontal)
        .bind(self.prism_vertical_diopters)
        .bind(&self.base_vertical)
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
    pub eye: PatchValue<String>,
    #[serde(default)]
    pub sphere_diopters: PatchNullable<f64>,
    #[serde(default)]
    pub cylinder_diopters: PatchNullable<f64>,
    #[serde(default)]
    pub axis_degrees: PatchNullable<i32>,
    #[serde(default)]
    pub addition_diopters: PatchNullable<f64>,
    #[serde(default)]
    pub intermediate_addition_diopters: PatchNullable<f64>,
    #[serde(default)]
    pub prism_horizontal_diopters: PatchValue<f64>,
    #[serde(default)]
    pub base_horizontal: PatchValue<String>,
    #[serde(default)]
    pub prism_vertical_diopters: PatchValue<f64>,
    #[serde(default)]
    pub base_vertical: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            eye_prescription_id: self.eye_prescription_id.apply(current.eye_prescription_id),
            eye: self.eye.apply(current.eye),
            sphere_diopters: self.sphere_diopters.apply(current.sphere_diopters),
            cylinder_diopters: self.cylinder_diopters.apply(current.cylinder_diopters),
            axis_degrees: self.axis_degrees.apply(current.axis_degrees),
            addition_diopters: self.addition_diopters.apply(current.addition_diopters),
            intermediate_addition_diopters: self.intermediate_addition_diopters.apply(current.intermediate_addition_diopters),
            prism_horizontal_diopters: self.prism_horizontal_diopters.apply(current.prism_horizontal_diopters),
            base_horizontal: self.base_horizontal.apply(current.base_horizontal),
            prism_vertical_diopters: self.prism_vertical_diopters.apply(current.prism_vertical_diopters),
            base_vertical: self.base_vertical.apply(current.base_vertical),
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
        .prefix("api/eye-prescription/eye_prescription_eyes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
