#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hypertension_review_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub control_status: String,
    pub hypertension_stage: String,
    pub review_status: String,
    pub primary_source: String,
    pub target_group: String,
    pub clinic_target_systolic: Option<i32>,
    pub clinic_target_diastolic: Option<i32>,
    pub home_target_systolic: Option<i32>,
    pub home_target_diastolic: Option<i32>,
    pub graded_at: DateTimeWithTimeZone,
    pub hypertension_review_id: Uuid,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hypertension_review_grades (control_status, hypertension_stage, \
            review_status, primary_source, target_group, clinic_target_systolic, \
            clinic_target_diastolic, home_target_systolic, home_target_diastolic, \
            graded_at, hypertension_review_id, provisional, missing_items) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, FALSE), \
            COALESCE($13, '[]')) RETURNING *",
        )
        .bind(&self.control_status)
        .bind(&self.hypertension_stage)
        .bind(&self.review_status)
        .bind(&self.primary_source)
        .bind(&self.target_group)
        .bind(self.clinic_target_systolic)
        .bind(self.clinic_target_diastolic)
        .bind(self.home_target_systolic)
        .bind(self.home_target_diastolic)
        .bind(self.graded_at)
        .bind(self.hypertension_review_id)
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
            "UPDATE hypertension_review_grades SET control_status = $2, \
            hypertension_stage = $3, review_status = $4, primary_source = $5, \
            target_group = $6, clinic_target_systolic = $7, clinic_target_diastolic = \
            $8, home_target_systolic = $9, home_target_diastolic = $10, graded_at = $11, \
            hypertension_review_id = $12, provisional = COALESCE($13, provisional), \
            missing_items = COALESCE($14, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(&self.control_status)
        .bind(&self.hypertension_stage)
        .bind(&self.review_status)
        .bind(&self.primary_source)
        .bind(&self.target_group)
        .bind(self.clinic_target_systolic)
        .bind(self.clinic_target_diastolic)
        .bind(self.home_target_systolic)
        .bind(self.home_target_diastolic)
        .bind(self.graded_at)
        .bind(self.hypertension_review_id)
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
    pub control_status: PatchValue<String>,
    #[serde(default)]
    pub hypertension_stage: PatchValue<String>,
    #[serde(default)]
    pub review_status: PatchValue<String>,
    #[serde(default)]
    pub primary_source: PatchValue<String>,
    #[serde(default)]
    pub target_group: PatchValue<String>,
    #[serde(default)]
    pub clinic_target_systolic: PatchNullable<i32>,
    #[serde(default)]
    pub clinic_target_diastolic: PatchNullable<i32>,
    #[serde(default)]
    pub home_target_systolic: PatchNullable<i32>,
    #[serde(default)]
    pub home_target_diastolic: PatchNullable<i32>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub hypertension_review_id: PatchValue<Uuid>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            control_status: self.control_status.apply(current.control_status),
            hypertension_stage: self.hypertension_stage.apply(current.hypertension_stage),
            review_status: self.review_status.apply(current.review_status),
            primary_source: self.primary_source.apply(current.primary_source),
            target_group: self.target_group.apply(current.target_group),
            clinic_target_systolic: self.clinic_target_systolic.apply(current.clinic_target_systolic),
            clinic_target_diastolic: self.clinic_target_diastolic.apply(current.clinic_target_diastolic),
            home_target_systolic: self.home_target_systolic.apply(current.home_target_systolic),
            home_target_diastolic: self.home_target_diastolic.apply(current.home_target_diastolic),
            graded_at: self.graded_at.apply(current.graded_at),
            hypertension_review_id: self.hypertension_review_id.apply(current.hypertension_review_id),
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
        .prefix("api/hypertension-review/hypertension_review_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
