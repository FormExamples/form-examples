#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::structured_medication_review_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub structured_medication_review_id: Uuid,
    pub review_status: String,
    pub anticholinergic_burden_score: i32,
    pub anticholinergic_band: String,
    pub polypharmacy_band: String,
    pub burden_band: String,
    pub medicine_count: i32,
    pub regular_medicine_count: i32,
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
            "INSERT INTO structured_medication_review_grades \
            (structured_medication_review_id, review_status, \
            anticholinergic_burden_score, anticholinergic_band, polypharmacy_band, \
            burden_band, medicine_count, regular_medicine_count, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, \
            FALSE), COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.structured_medication_review_id)
        .bind(&self.review_status)
        .bind(self.anticholinergic_burden_score)
        .bind(&self.anticholinergic_band)
        .bind(&self.polypharmacy_band)
        .bind(&self.burden_band)
        .bind(self.medicine_count)
        .bind(self.regular_medicine_count)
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
            "UPDATE structured_medication_review_grades SET \
            structured_medication_review_id = $2, review_status = $3, \
            anticholinergic_burden_score = $4, anticholinergic_band = $5, \
            polypharmacy_band = $6, burden_band = $7, medicine_count = $8, \
            regular_medicine_count = $9, graded_at = $10, provisional = COALESCE($11, \
            provisional), missing_items = COALESCE($12, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.structured_medication_review_id)
        .bind(&self.review_status)
        .bind(self.anticholinergic_burden_score)
        .bind(&self.anticholinergic_band)
        .bind(&self.polypharmacy_band)
        .bind(&self.burden_band)
        .bind(self.medicine_count)
        .bind(self.regular_medicine_count)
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
    pub structured_medication_review_id: PatchValue<Uuid>,
    #[serde(default)]
    pub review_status: PatchValue<String>,
    #[serde(default)]
    pub anticholinergic_burden_score: PatchValue<i32>,
    #[serde(default)]
    pub anticholinergic_band: PatchValue<String>,
    #[serde(default)]
    pub polypharmacy_band: PatchValue<String>,
    #[serde(default)]
    pub burden_band: PatchValue<String>,
    #[serde(default)]
    pub medicine_count: PatchValue<i32>,
    #[serde(default)]
    pub regular_medicine_count: PatchValue<i32>,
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
            structured_medication_review_id: self.structured_medication_review_id.apply(current.structured_medication_review_id),
            review_status: self.review_status.apply(current.review_status),
            anticholinergic_burden_score: self.anticholinergic_burden_score.apply(current.anticholinergic_burden_score),
            anticholinergic_band: self.anticholinergic_band.apply(current.anticholinergic_band),
            polypharmacy_band: self.polypharmacy_band.apply(current.polypharmacy_band),
            burden_band: self.burden_band.apply(current.burden_band),
            medicine_count: self.medicine_count.apply(current.medicine_count),
            regular_medicine_count: self.regular_medicine_count.apply(current.regular_medicine_count),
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
        .prefix("api/structured-medication-review/structured_medication_review_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
