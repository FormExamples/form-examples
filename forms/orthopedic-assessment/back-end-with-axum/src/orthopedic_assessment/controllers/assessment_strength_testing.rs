//! Assessment strength testing module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_strength_testings::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Grip strength affected kg.
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub grip_strength_affected_kg: Option<f64>,
    /// Grip strength unaffected kg.
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub grip_strength_unaffected_kg: Option<f64>,
    /// Overall strength status.
    pub overall_strength_status: String,
    /// Strength testing notes.
    #[validate(length(max = TEXT_MAX))]
    pub strength_testing_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_strength_testings (assessment_id, \
            grip_strength_affected_kg, grip_strength_unaffected_kg, \
            overall_strength_status, strength_testing_notes) VALUES ($1, $2, $3, $4, $5) \
            RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.grip_strength_affected_kg)
        .bind(self.grip_strength_unaffected_kg)
        .bind(&self.overall_strength_status)
        .bind(&self.strength_testing_notes)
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
            "UPDATE assessment_strength_testings SET assessment_id = $2, \
            grip_strength_affected_kg = $3, grip_strength_unaffected_kg = $4, \
            overall_strength_status = $5, strength_testing_notes = $6, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.grip_strength_affected_kg)
        .bind(self.grip_strength_unaffected_kg)
        .bind(&self.overall_strength_status)
        .bind(&self.strength_testing_notes)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub grip_strength_affected_kg: PatchNullable<f64>,
    #[serde(default)]
    pub grip_strength_unaffected_kg: PatchNullable<f64>,
    #[serde(default)]
    pub overall_strength_status: PatchValue<String>,
    #[serde(default)]
    pub strength_testing_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            grip_strength_affected_kg: self.grip_strength_affected_kg.apply(current.grip_strength_affected_kg),
            grip_strength_unaffected_kg: self.grip_strength_unaffected_kg.apply(current.grip_strength_unaffected_kg),
            overall_strength_status: self.overall_strength_status.apply(current.overall_strength_status),
            strength_testing_notes: self.strength_testing_notes.apply(current.strength_testing_notes),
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
        .prefix("api/orthopedic-assessment/assessment_strength_testings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
