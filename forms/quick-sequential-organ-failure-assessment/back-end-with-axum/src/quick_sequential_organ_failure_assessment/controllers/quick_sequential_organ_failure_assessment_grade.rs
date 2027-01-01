#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::quick_sequential_organ_failure_assessment_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub quick_sequential_organ_failure_assessment_id: Uuid,
    pub respiratory_rate_point: Option<i32>,
    pub mentation_point: Option<i32>,
    pub systolic_blood_pressure_point: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    pub threshold_met: String,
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
            "INSERT INTO quick_sequential_organ_failure_assessment_grades \
            (quick_sequential_organ_failure_assessment_id, respiratory_rate_point, \
            mentation_point, systolic_blood_pressure_point, total_score, risk_band, \
            threshold_met, graded_at, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, COALESCE($9, FALSE), COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.quick_sequential_organ_failure_assessment_id)
        .bind(self.respiratory_rate_point)
        .bind(self.mentation_point)
        .bind(self.systolic_blood_pressure_point)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.threshold_met)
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
            "UPDATE quick_sequential_organ_failure_assessment_grades SET \
            quick_sequential_organ_failure_assessment_id = $2, respiratory_rate_point = \
            $3, mentation_point = $4, systolic_blood_pressure_point = $5, total_score = \
            $6, risk_band = $7, threshold_met = $8, graded_at = $9, provisional = \
            COALESCE($10, provisional), missing_items = COALESCE($11, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.quick_sequential_organ_failure_assessment_id)
        .bind(self.respiratory_rate_point)
        .bind(self.mentation_point)
        .bind(self.systolic_blood_pressure_point)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.threshold_met)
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
    pub quick_sequential_organ_failure_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub respiratory_rate_point: PatchNullable<i32>,
    #[serde(default)]
    pub mentation_point: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_blood_pressure_point: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub threshold_met: PatchValue<String>,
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
            quick_sequential_organ_failure_assessment_id: self.quick_sequential_organ_failure_assessment_id.apply(current.quick_sequential_organ_failure_assessment_id),
            respiratory_rate_point: self.respiratory_rate_point.apply(current.respiratory_rate_point),
            mentation_point: self.mentation_point.apply(current.mentation_point),
            systolic_blood_pressure_point: self.systolic_blood_pressure_point.apply(current.systolic_blood_pressure_point),
            total_score: self.total_score.apply(current.total_score),
            risk_band: self.risk_band.apply(current.risk_band),
            threshold_met: self.threshold_met.apply(current.threshold_met),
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
        .prefix("api/quick-sequential-organ-failure-assessment/quick_sequential_organ_failure_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
