#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::diabetes_eye_screening_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub diabetes_eye_screening_id: Uuid,
    pub worst_retinopathy: String,
    pub worst_maculopathy: String,
    pub any_ungradable: String,
    pub outcome: String,
    pub referral: String,
    pub recall_interval_months: Option<i32>,
    pub status: String,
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
            "INSERT INTO diabetes_eye_screening_grades (diabetes_eye_screening_id, \
            worst_retinopathy, worst_maculopathy, any_ungradable, outcome, referral, \
            recall_interval_months, status, graded_at, provisional, missing_items) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, FALSE), \
            COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.diabetes_eye_screening_id)
        .bind(&self.worst_retinopathy)
        .bind(&self.worst_maculopathy)
        .bind(&self.any_ungradable)
        .bind(&self.outcome)
        .bind(&self.referral)
        .bind(self.recall_interval_months)
        .bind(&self.status)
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
            "UPDATE diabetes_eye_screening_grades SET diabetes_eye_screening_id = $2, \
            worst_retinopathy = $3, worst_maculopathy = $4, any_ungradable = $5, outcome \
            = $6, referral = $7, recall_interval_months = $8, status = $9, graded_at = \
            $10, provisional = COALESCE($11, provisional), missing_items = COALESCE($12, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.diabetes_eye_screening_id)
        .bind(&self.worst_retinopathy)
        .bind(&self.worst_maculopathy)
        .bind(&self.any_ungradable)
        .bind(&self.outcome)
        .bind(&self.referral)
        .bind(self.recall_interval_months)
        .bind(&self.status)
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
    pub diabetes_eye_screening_id: PatchValue<Uuid>,
    #[serde(default)]
    pub worst_retinopathy: PatchValue<String>,
    #[serde(default)]
    pub worst_maculopathy: PatchValue<String>,
    #[serde(default)]
    pub any_ungradable: PatchValue<String>,
    #[serde(default)]
    pub outcome: PatchValue<String>,
    #[serde(default)]
    pub referral: PatchValue<String>,
    #[serde(default)]
    pub recall_interval_months: PatchNullable<i32>,
    #[serde(default)]
    pub status: PatchValue<String>,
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
            diabetes_eye_screening_id: self.diabetes_eye_screening_id.apply(current.diabetes_eye_screening_id),
            worst_retinopathy: self.worst_retinopathy.apply(current.worst_retinopathy),
            worst_maculopathy: self.worst_maculopathy.apply(current.worst_maculopathy),
            any_ungradable: self.any_ungradable.apply(current.any_ungradable),
            outcome: self.outcome.apply(current.outcome),
            referral: self.referral.apply(current.referral),
            recall_interval_months: self.recall_interval_months.apply(current.recall_interval_months),
            status: self.status.apply(current.status),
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
        .prefix("api/diabetes-eye-screening/diabetes_eye_screening_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
