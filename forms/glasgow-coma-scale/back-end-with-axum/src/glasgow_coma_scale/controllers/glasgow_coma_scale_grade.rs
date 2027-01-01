#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::glasgow_coma_scale_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub glasgow_coma_scale_id: Uuid,
    pub eye_score: Option<i32>,
    pub verbal_score: Option<i32>,
    pub motor_score: Option<i32>,
    pub total_score: Option<i32>,
    pub breakdown: String,
    pub total_display: String,
    pub severity_band: String,
    pub pupil_reactivity_score: Option<i32>,
    pub gcs_p: Option<i32>,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO glasgow_coma_scale_grades (glasgow_coma_scale_id, eye_score, \
            verbal_score, motor_score, total_score, breakdown, total_display, \
            severity_band, pupil_reactivity_score, gcs_p, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            COALESCE($12, FALSE), COALESCE($13, '[]')) RETURNING *",
        )
        .bind(self.glasgow_coma_scale_id)
        .bind(self.eye_score)
        .bind(self.verbal_score)
        .bind(self.motor_score)
        .bind(self.total_score)
        .bind(&self.breakdown)
        .bind(&self.total_display)
        .bind(&self.severity_band)
        .bind(self.pupil_reactivity_score)
        .bind(self.gcs_p)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE glasgow_coma_scale_grades SET glasgow_coma_scale_id = $2, eye_score = \
            $3, verbal_score = $4, motor_score = $5, total_score = $6, breakdown = $7, \
            total_display = $8, severity_band = $9, pupil_reactivity_score = $10, gcs_p \
            = $11, graded_at = $12, provisional = COALESCE($13, provisional), \
            missing_items = COALESCE($14, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.glasgow_coma_scale_id)
        .bind(self.eye_score)
        .bind(self.verbal_score)
        .bind(self.motor_score)
        .bind(self.total_score)
        .bind(&self.breakdown)
        .bind(&self.total_display)
        .bind(&self.severity_band)
        .bind(self.pupil_reactivity_score)
        .bind(self.gcs_p)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub glasgow_coma_scale_id: PatchValue<Uuid>,
    #[serde(default)]
    pub eye_score: PatchNullable<i32>,
    #[serde(default)]
    pub verbal_score: PatchNullable<i32>,
    #[serde(default)]
    pub motor_score: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub breakdown: PatchValue<String>,
    #[serde(default)]
    pub total_display: PatchValue<String>,
    #[serde(default)]
    pub severity_band: PatchValue<String>,
    #[serde(default)]
    pub pupil_reactivity_score: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_p: PatchNullable<i32>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            glasgow_coma_scale_id: self.glasgow_coma_scale_id.apply(current.glasgow_coma_scale_id),
            eye_score: self.eye_score.apply(current.eye_score),
            verbal_score: self.verbal_score.apply(current.verbal_score),
            motor_score: self.motor_score.apply(current.motor_score),
            total_score: self.total_score.apply(current.total_score),
            breakdown: self.breakdown.apply(current.breakdown),
            total_display: self.total_display.apply(current.total_display),
            severity_band: self.severity_band.apply(current.severity_band),
            pupil_reactivity_score: self.pupil_reactivity_score.apply(current.pupil_reactivity_score),
            gcs_p: self.gcs_p.apply(current.gcs_p),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/glasgow-coma-scale/glasgow_coma_scale_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
