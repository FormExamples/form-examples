#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::post_anaesthesia_care_unit_record_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub post_anaesthesia_care_unit_record_id: Uuid,
    pub activity_score: Option<i32>,
    pub respiration_score: Option<i32>,
    pub circulation_score: Option<i32>,
    pub consciousness_score: Option<i32>,
    pub oxygen_saturation_score: Option<i32>,
    pub aldrete_total: Option<i32>,
    pub discharge_ready: String,
    pub padss_total: Option<i32>,
    pub padss_street_fit: String,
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
            "INSERT INTO post_anaesthesia_care_unit_record_grades \
            (post_anaesthesia_care_unit_record_id, activity_score, respiration_score, \
            circulation_score, consciousness_score, oxygen_saturation_score, \
            aldrete_total, discharge_ready, padss_total, padss_street_fit, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, COALESCE($12, FALSE), COALESCE($13, '[]')) RETURNING *",
        )
        .bind(self.post_anaesthesia_care_unit_record_id)
        .bind(self.activity_score)
        .bind(self.respiration_score)
        .bind(self.circulation_score)
        .bind(self.consciousness_score)
        .bind(self.oxygen_saturation_score)
        .bind(self.aldrete_total)
        .bind(&self.discharge_ready)
        .bind(self.padss_total)
        .bind(&self.padss_street_fit)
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
            "UPDATE post_anaesthesia_care_unit_record_grades SET \
            post_anaesthesia_care_unit_record_id = $2, activity_score = $3, \
            respiration_score = $4, circulation_score = $5, consciousness_score = $6, \
            oxygen_saturation_score = $7, aldrete_total = $8, discharge_ready = $9, \
            padss_total = $10, padss_street_fit = $11, graded_at = $12, provisional = \
            COALESCE($13, provisional), missing_items = COALESCE($14, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.post_anaesthesia_care_unit_record_id)
        .bind(self.activity_score)
        .bind(self.respiration_score)
        .bind(self.circulation_score)
        .bind(self.consciousness_score)
        .bind(self.oxygen_saturation_score)
        .bind(self.aldrete_total)
        .bind(&self.discharge_ready)
        .bind(self.padss_total)
        .bind(&self.padss_street_fit)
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
    pub post_anaesthesia_care_unit_record_id: PatchValue<Uuid>,
    #[serde(default)]
    pub activity_score: PatchNullable<i32>,
    #[serde(default)]
    pub respiration_score: PatchNullable<i32>,
    #[serde(default)]
    pub circulation_score: PatchNullable<i32>,
    #[serde(default)]
    pub consciousness_score: PatchNullable<i32>,
    #[serde(default)]
    pub oxygen_saturation_score: PatchNullable<i32>,
    #[serde(default)]
    pub aldrete_total: PatchNullable<i32>,
    #[serde(default)]
    pub discharge_ready: PatchValue<String>,
    #[serde(default)]
    pub padss_total: PatchNullable<i32>,
    #[serde(default)]
    pub padss_street_fit: PatchValue<String>,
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
            post_anaesthesia_care_unit_record_id: self.post_anaesthesia_care_unit_record_id.apply(current.post_anaesthesia_care_unit_record_id),
            activity_score: self.activity_score.apply(current.activity_score),
            respiration_score: self.respiration_score.apply(current.respiration_score),
            circulation_score: self.circulation_score.apply(current.circulation_score),
            consciousness_score: self.consciousness_score.apply(current.consciousness_score),
            oxygen_saturation_score: self.oxygen_saturation_score.apply(current.oxygen_saturation_score),
            aldrete_total: self.aldrete_total.apply(current.aldrete_total),
            discharge_ready: self.discharge_ready.apply(current.discharge_ready),
            padss_total: self.padss_total.apply(current.padss_total),
            padss_street_fit: self.padss_street_fit.apply(current.padss_street_fit),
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
        .prefix("api/post-anaesthesia-care-unit-record/post_anaesthesia_care_unit_record_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
