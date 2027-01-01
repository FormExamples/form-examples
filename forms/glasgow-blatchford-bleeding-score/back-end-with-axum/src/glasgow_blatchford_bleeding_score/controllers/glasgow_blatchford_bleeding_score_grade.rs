#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::glasgow_blatchford_bleeding_score_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub glasgow_blatchford_bleeding_score_id: Uuid,
    pub blood_urea_points: Option<i32>,
    pub haemoglobin_points: Option<i32>,
    pub systolic_blood_pressure_points: Option<i32>,
    pub pulse_point: Option<i32>,
    pub melaena_point: Option<i32>,
    pub syncope_point: Option<i32>,
    pub hepatic_disease_point: Option<i32>,
    pub cardiac_failure_point: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommended_management: String,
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
            "INSERT INTO glasgow_blatchford_bleeding_score_grades \
            (glasgow_blatchford_bleeding_score_id, blood_urea_points, \
            haemoglobin_points, systolic_blood_pressure_points, pulse_point, \
            melaena_point, syncope_point, hepatic_disease_point, cardiac_failure_point, \
            total_score, risk_band, recommended_management, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, COALESCE($14, FALSE), COALESCE($15, '[]')) RETURNING *",
        )
        .bind(self.glasgow_blatchford_bleeding_score_id)
        .bind(self.blood_urea_points)
        .bind(self.haemoglobin_points)
        .bind(self.systolic_blood_pressure_points)
        .bind(self.pulse_point)
        .bind(self.melaena_point)
        .bind(self.syncope_point)
        .bind(self.hepatic_disease_point)
        .bind(self.cardiac_failure_point)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.recommended_management)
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
            "UPDATE glasgow_blatchford_bleeding_score_grades SET \
            glasgow_blatchford_bleeding_score_id = $2, blood_urea_points = $3, \
            haemoglobin_points = $4, systolic_blood_pressure_points = $5, pulse_point = \
            $6, melaena_point = $7, syncope_point = $8, hepatic_disease_point = $9, \
            cardiac_failure_point = $10, total_score = $11, risk_band = $12, \
            recommended_management = $13, graded_at = $14, provisional = COALESCE($15, \
            provisional), missing_items = COALESCE($16, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.glasgow_blatchford_bleeding_score_id)
        .bind(self.blood_urea_points)
        .bind(self.haemoglobin_points)
        .bind(self.systolic_blood_pressure_points)
        .bind(self.pulse_point)
        .bind(self.melaena_point)
        .bind(self.syncope_point)
        .bind(self.hepatic_disease_point)
        .bind(self.cardiac_failure_point)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.recommended_management)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub glasgow_blatchford_bleeding_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub blood_urea_points: PatchNullable<i32>,
    #[serde(default)]
    pub haemoglobin_points: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_blood_pressure_points: PatchNullable<i32>,
    #[serde(default)]
    pub pulse_point: PatchNullable<i32>,
    #[serde(default)]
    pub melaena_point: PatchNullable<i32>,
    #[serde(default)]
    pub syncope_point: PatchNullable<i32>,
    #[serde(default)]
    pub hepatic_disease_point: PatchNullable<i32>,
    #[serde(default)]
    pub cardiac_failure_point: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub recommended_management: PatchValue<String>,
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
            glasgow_blatchford_bleeding_score_id: self.glasgow_blatchford_bleeding_score_id.apply(current.glasgow_blatchford_bleeding_score_id),
            blood_urea_points: self.blood_urea_points.apply(current.blood_urea_points),
            haemoglobin_points: self.haemoglobin_points.apply(current.haemoglobin_points),
            systolic_blood_pressure_points: self.systolic_blood_pressure_points.apply(current.systolic_blood_pressure_points),
            pulse_point: self.pulse_point.apply(current.pulse_point),
            melaena_point: self.melaena_point.apply(current.melaena_point),
            syncope_point: self.syncope_point.apply(current.syncope_point),
            hepatic_disease_point: self.hepatic_disease_point.apply(current.hepatic_disease_point),
            cardiac_failure_point: self.cardiac_failure_point.apply(current.cardiac_failure_point),
            total_score: self.total_score.apply(current.total_score),
            risk_band: self.risk_band.apply(current.risk_band),
            recommended_management: self.recommended_management.apply(current.recommended_management),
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
        merged.validate().map_err(|e| unprocessable(&e))?;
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
    params.validate().map_err(|e| unprocessable(&e))?;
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
        .prefix("api/glasgow-blatchford-bleeding-score/glasgow_blatchford_bleeding_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
