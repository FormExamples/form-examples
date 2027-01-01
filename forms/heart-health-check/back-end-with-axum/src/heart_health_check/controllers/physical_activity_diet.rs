//! Physical activity diet module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::physical_activity_diets::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Physical activity minutes per week.
    pub physical_activity_minutes_per_week: Option<i32>,
    /// Activity intensity.
    pub activity_intensity: String,
    /// Fruit veg portions per day.
    pub fruit_veg_portions_per_day: Option<i32>,
    /// Diet quality.
    pub diet_quality: String,
    /// Salt intake.
    pub salt_intake: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO physical_activity_diets (assessment_id, \
            physical_activity_minutes_per_week, activity_intensity, \
            fruit_veg_portions_per_day, diet_quality, salt_intake) VALUES ($1, $2, $3, \
            $4, $5, $6) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.physical_activity_minutes_per_week)
        .bind(&self.activity_intensity)
        .bind(self.fruit_veg_portions_per_day)
        .bind(&self.diet_quality)
        .bind(&self.salt_intake)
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
            "UPDATE physical_activity_diets SET assessment_id = $2, \
            physical_activity_minutes_per_week = $3, activity_intensity = $4, \
            fruit_veg_portions_per_day = $5, diet_quality = $6, salt_intake = $7, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.physical_activity_minutes_per_week)
        .bind(&self.activity_intensity)
        .bind(self.fruit_veg_portions_per_day)
        .bind(&self.diet_quality)
        .bind(&self.salt_intake)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub physical_activity_minutes_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub activity_intensity: PatchValue<String>,
    #[serde(default)]
    pub fruit_veg_portions_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub diet_quality: PatchValue<String>,
    #[serde(default)]
    pub salt_intake: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            physical_activity_minutes_per_week: self.physical_activity_minutes_per_week.apply(current.physical_activity_minutes_per_week),
            activity_intensity: self.activity_intensity.apply(current.activity_intensity),
            fruit_veg_portions_per_day: self.fruit_veg_portions_per_day.apply(current.fruit_veg_portions_per_day),
            diet_quality: self.diet_quality.apply(current.diet_quality),
            salt_intake: self.salt_intake.apply(current.salt_intake),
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
        .prefix("api/heart-health-check/physical_activity_diets/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
