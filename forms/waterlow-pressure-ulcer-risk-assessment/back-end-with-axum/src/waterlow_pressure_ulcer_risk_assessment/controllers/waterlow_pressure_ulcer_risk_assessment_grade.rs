#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::waterlow_pressure_ulcer_risk_assessment_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub waterlow_pressure_ulcer_risk_assessment_id: Uuid,
    pub build_points: Option<i32>,
    pub skin_points: Option<i32>,
    pub sex_points: Option<i32>,
    pub age_points: Option<i32>,
    pub continence_points: Option<i32>,
    pub mobility_points: Option<i32>,
    pub tissue_malnutrition_points: Option<i32>,
    pub neurological_deficit_points: Option<i32>,
    pub major_surgery_trauma_points: Option<i32>,
    pub medication_points: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub prevention_actions: String,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub nutrition_points: Option<i32>,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO waterlow_pressure_ulcer_risk_assessment_grades \
            (waterlow_pressure_ulcer_risk_assessment_id, build_points, skin_points, \
            sex_points, age_points, continence_points, mobility_points, \
            tissue_malnutrition_points, neurological_deficit_points, \
            major_surgery_trauma_points, medication_points, total_score, risk_band, \
            prevention_actions, graded_at, nutrition_points, provisional, missing_items) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, COALESCE($17, FALSE), COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.waterlow_pressure_ulcer_risk_assessment_id)
        .bind(self.build_points)
        .bind(self.skin_points)
        .bind(self.sex_points)
        .bind(self.age_points)
        .bind(self.continence_points)
        .bind(self.mobility_points)
        .bind(self.tissue_malnutrition_points)
        .bind(self.neurological_deficit_points)
        .bind(self.major_surgery_trauma_points)
        .bind(self.medication_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.prevention_actions)
        .bind(self.graded_at)
        .bind(self.nutrition_points)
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
            "UPDATE waterlow_pressure_ulcer_risk_assessment_grades SET \
            waterlow_pressure_ulcer_risk_assessment_id = $2, build_points = $3, \
            skin_points = $4, sex_points = $5, age_points = $6, continence_points = $7, \
            mobility_points = $8, tissue_malnutrition_points = $9, \
            neurological_deficit_points = $10, major_surgery_trauma_points = $11, \
            medication_points = $12, total_score = $13, risk_band = $14, \
            prevention_actions = $15, graded_at = $16, nutrition_points = $17, \
            provisional = COALESCE($18, provisional), missing_items = COALESCE($19, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.waterlow_pressure_ulcer_risk_assessment_id)
        .bind(self.build_points)
        .bind(self.skin_points)
        .bind(self.sex_points)
        .bind(self.age_points)
        .bind(self.continence_points)
        .bind(self.mobility_points)
        .bind(self.tissue_malnutrition_points)
        .bind(self.neurological_deficit_points)
        .bind(self.major_surgery_trauma_points)
        .bind(self.medication_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.prevention_actions)
        .bind(self.graded_at)
        .bind(self.nutrition_points)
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
    pub waterlow_pressure_ulcer_risk_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub build_points: PatchNullable<i32>,
    #[serde(default)]
    pub skin_points: PatchNullable<i32>,
    #[serde(default)]
    pub sex_points: PatchNullable<i32>,
    #[serde(default)]
    pub age_points: PatchNullable<i32>,
    #[serde(default)]
    pub continence_points: PatchNullable<i32>,
    #[serde(default)]
    pub mobility_points: PatchNullable<i32>,
    #[serde(default)]
    pub tissue_malnutrition_points: PatchNullable<i32>,
    #[serde(default)]
    pub neurological_deficit_points: PatchNullable<i32>,
    #[serde(default)]
    pub major_surgery_trauma_points: PatchNullable<i32>,
    #[serde(default)]
    pub medication_points: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub prevention_actions: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub nutrition_points: PatchNullable<i32>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            waterlow_pressure_ulcer_risk_assessment_id: self.waterlow_pressure_ulcer_risk_assessment_id.apply(current.waterlow_pressure_ulcer_risk_assessment_id),
            build_points: self.build_points.apply(current.build_points),
            skin_points: self.skin_points.apply(current.skin_points),
            sex_points: self.sex_points.apply(current.sex_points),
            age_points: self.age_points.apply(current.age_points),
            continence_points: self.continence_points.apply(current.continence_points),
            mobility_points: self.mobility_points.apply(current.mobility_points),
            tissue_malnutrition_points: self.tissue_malnutrition_points.apply(current.tissue_malnutrition_points),
            neurological_deficit_points: self.neurological_deficit_points.apply(current.neurological_deficit_points),
            major_surgery_trauma_points: self.major_surgery_trauma_points.apply(current.major_surgery_trauma_points),
            medication_points: self.medication_points.apply(current.medication_points),
            total_score: self.total_score.apply(current.total_score),
            risk_band: self.risk_band.apply(current.risk_band),
            prevention_actions: self.prevention_actions.apply(current.prevention_actions),
            graded_at: self.graded_at.apply(current.graded_at),
            nutrition_points: self.nutrition_points.apply(current.nutrition_points),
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
        .prefix("api/waterlow-pressure-ulcer-risk-assessment/waterlow_pressure_ulcer_risk_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
