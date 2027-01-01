#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::heart_failure_review_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub heart_failure_review_id: Uuid,
    pub nyha_status: String,
    pub medication_optimisation_status: String,
    pub review_status: String,
    pub indicated_pillars: Option<i32>,
    pub prescribed_pillars: Option<i32>,
    pub missing_pillars: String,
    pub completeness_score: Option<i32>,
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
            "INSERT INTO heart_failure_review_grades (heart_failure_review_id, \
            nyha_status, medication_optimisation_status, review_status, \
            indicated_pillars, prescribed_pillars, missing_pillars, completeness_score, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, COALESCE($10, FALSE), COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.heart_failure_review_id)
        .bind(&self.nyha_status)
        .bind(&self.medication_optimisation_status)
        .bind(&self.review_status)
        .bind(self.indicated_pillars)
        .bind(self.prescribed_pillars)
        .bind(&self.missing_pillars)
        .bind(self.completeness_score)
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
            "UPDATE heart_failure_review_grades SET heart_failure_review_id = $2, \
            nyha_status = $3, medication_optimisation_status = $4, review_status = $5, \
            indicated_pillars = $6, prescribed_pillars = $7, missing_pillars = $8, \
            completeness_score = $9, graded_at = $10, provisional = COALESCE($11, \
            provisional), missing_items = COALESCE($12, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.heart_failure_review_id)
        .bind(&self.nyha_status)
        .bind(&self.medication_optimisation_status)
        .bind(&self.review_status)
        .bind(self.indicated_pillars)
        .bind(self.prescribed_pillars)
        .bind(&self.missing_pillars)
        .bind(self.completeness_score)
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
    pub heart_failure_review_id: PatchValue<Uuid>,
    #[serde(default)]
    pub nyha_status: PatchValue<String>,
    #[serde(default)]
    pub medication_optimisation_status: PatchValue<String>,
    #[serde(default)]
    pub review_status: PatchValue<String>,
    #[serde(default)]
    pub indicated_pillars: PatchNullable<i32>,
    #[serde(default)]
    pub prescribed_pillars: PatchNullable<i32>,
    #[serde(default)]
    pub missing_pillars: PatchValue<String>,
    #[serde(default)]
    pub completeness_score: PatchNullable<i32>,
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
            heart_failure_review_id: self.heart_failure_review_id.apply(current.heart_failure_review_id),
            nyha_status: self.nyha_status.apply(current.nyha_status),
            medication_optimisation_status: self.medication_optimisation_status.apply(current.medication_optimisation_status),
            review_status: self.review_status.apply(current.review_status),
            indicated_pillars: self.indicated_pillars.apply(current.indicated_pillars),
            prescribed_pillars: self.prescribed_pillars.apply(current.prescribed_pillars),
            missing_pillars: self.missing_pillars.apply(current.missing_pillars),
            completeness_score: self.completeness_score.apply(current.completeness_score),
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
        .prefix("api/heart-failure-review/heart_failure_review_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
