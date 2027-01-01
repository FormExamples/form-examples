#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::apgar_score_timepoints::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub apgar_score_id: Uuid,
    pub timepoint_minutes: Option<i32>,
    pub appearance: String,
    pub pulse: String,
    pub grimace: String,
    pub activity: String,
    pub respiration: String,
    pub total: Option<i32>,
    pub band: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO apgar_score_timepoints (apgar_score_id, timepoint_minutes, \
            appearance, pulse, grimace, activity, respiration, total, band) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.apgar_score_id)
        .bind(self.timepoint_minutes)
        .bind(&self.appearance)
        .bind(&self.pulse)
        .bind(&self.grimace)
        .bind(&self.activity)
        .bind(&self.respiration)
        .bind(self.total)
        .bind(&self.band)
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
            "UPDATE apgar_score_timepoints SET apgar_score_id = $2, timepoint_minutes = \
            $3, appearance = $4, pulse = $5, grimace = $6, activity = $7, respiration = \
            $8, total = $9, band = $10, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.apgar_score_id)
        .bind(self.timepoint_minutes)
        .bind(&self.appearance)
        .bind(&self.pulse)
        .bind(&self.grimace)
        .bind(&self.activity)
        .bind(&self.respiration)
        .bind(self.total)
        .bind(&self.band)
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
    pub apgar_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub timepoint_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub appearance: PatchValue<String>,
    #[serde(default)]
    pub pulse: PatchValue<String>,
    #[serde(default)]
    pub grimace: PatchValue<String>,
    #[serde(default)]
    pub activity: PatchValue<String>,
    #[serde(default)]
    pub respiration: PatchValue<String>,
    #[serde(default)]
    pub total: PatchNullable<i32>,
    #[serde(default)]
    pub band: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            apgar_score_id: self.apgar_score_id.apply(current.apgar_score_id),
            timepoint_minutes: self.timepoint_minutes.apply(current.timepoint_minutes),
            appearance: self.appearance.apply(current.appearance),
            pulse: self.pulse.apply(current.pulse),
            grimace: self.grimace.apply(current.grimace),
            activity: self.activity.apply(current.activity),
            respiration: self.respiration.apply(current.respiration),
            total: self.total.apply(current.total),
            band: self.band.apply(current.band),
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
        .prefix("api/apgar-score/apgar_score_timepoints/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
