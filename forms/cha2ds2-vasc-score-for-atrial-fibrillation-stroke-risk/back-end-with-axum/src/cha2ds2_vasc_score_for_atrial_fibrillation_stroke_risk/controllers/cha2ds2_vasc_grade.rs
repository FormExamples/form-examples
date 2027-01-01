#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::cha2ds2_vasc_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub cha2ds2_vasc_id: Uuid,
    pub congestive_heart_failure_points: Option<i32>,
    pub hypertension_points: Option<i32>,
    pub age_points: Option<i32>,
    pub diabetes_points: Option<i32>,
    pub stroke_points: Option<i32>,
    pub vascular_disease_points: Option<i32>,
    pub sex_points: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub annual_stroke_risk_percent: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub anticoagulation_recommendation: String,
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
            "INSERT INTO cha2ds2_vasc_grades (cha2ds2_vasc_id, \
            congestive_heart_failure_points, hypertension_points, age_points, \
            diabetes_points, stroke_points, vascular_disease_points, sex_points, \
            total_score, risk_band, annual_stroke_risk_percent, \
            anticoagulation_recommendation, graded_at, provisional, missing_items) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            COALESCE($14, FALSE), COALESCE($15, '[]')) RETURNING *",
        )
        .bind(self.cha2ds2_vasc_id)
        .bind(self.congestive_heart_failure_points)
        .bind(self.hypertension_points)
        .bind(self.age_points)
        .bind(self.diabetes_points)
        .bind(self.stroke_points)
        .bind(self.vascular_disease_points)
        .bind(self.sex_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(self.annual_stroke_risk_percent)
        .bind(&self.anticoagulation_recommendation)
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
            "UPDATE cha2ds2_vasc_grades SET cha2ds2_vasc_id = $2, \
            congestive_heart_failure_points = $3, hypertension_points = $4, age_points = \
            $5, diabetes_points = $6, stroke_points = $7, vascular_disease_points = $8, \
            sex_points = $9, total_score = $10, risk_band = $11, \
            annual_stroke_risk_percent = $12, anticoagulation_recommendation = $13, \
            graded_at = $14, provisional = COALESCE($15, provisional), missing_items = \
            COALESCE($16, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.cha2ds2_vasc_id)
        .bind(self.congestive_heart_failure_points)
        .bind(self.hypertension_points)
        .bind(self.age_points)
        .bind(self.diabetes_points)
        .bind(self.stroke_points)
        .bind(self.vascular_disease_points)
        .bind(self.sex_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(self.annual_stroke_risk_percent)
        .bind(&self.anticoagulation_recommendation)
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
    pub cha2ds2_vasc_id: PatchValue<Uuid>,
    #[serde(default)]
    pub congestive_heart_failure_points: PatchNullable<i32>,
    #[serde(default)]
    pub hypertension_points: PatchNullable<i32>,
    #[serde(default)]
    pub age_points: PatchNullable<i32>,
    #[serde(default)]
    pub diabetes_points: PatchNullable<i32>,
    #[serde(default)]
    pub stroke_points: PatchNullable<i32>,
    #[serde(default)]
    pub vascular_disease_points: PatchNullable<i32>,
    #[serde(default)]
    pub sex_points: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub annual_stroke_risk_percent: PatchNullable<f64>,
    #[serde(default)]
    pub anticoagulation_recommendation: PatchValue<String>,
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
            cha2ds2_vasc_id: self.cha2ds2_vasc_id.apply(current.cha2ds2_vasc_id),
            congestive_heart_failure_points: self.congestive_heart_failure_points.apply(current.congestive_heart_failure_points),
            hypertension_points: self.hypertension_points.apply(current.hypertension_points),
            age_points: self.age_points.apply(current.age_points),
            diabetes_points: self.diabetes_points.apply(current.diabetes_points),
            stroke_points: self.stroke_points.apply(current.stroke_points),
            vascular_disease_points: self.vascular_disease_points.apply(current.vascular_disease_points),
            sex_points: self.sex_points.apply(current.sex_points),
            total_score: self.total_score.apply(current.total_score),
            risk_band: self.risk_band.apply(current.risk_band),
            annual_stroke_risk_percent: self.annual_stroke_risk_percent.apply(current.annual_stroke_risk_percent),
            anticoagulation_recommendation: self.anticoagulation_recommendation.apply(current.anticoagulation_recommendation),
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
        .prefix("api/cha2ds2-vasc-score-for-atrial-fibrillation-stroke-risk/cha2ds2_vasc_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
