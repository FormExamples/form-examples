#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::padua_venous_thromboembolism_risk_assessment_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub padua_venous_thromboembolism_risk_assessment_id: Uuid,
    pub active_cancer_points: Option<i32>,
    pub previous_vte_points: Option<i32>,
    pub reduced_mobility_points: Option<i32>,
    pub known_thrombophilia_points: Option<i32>,
    pub recent_trauma_or_surgery_points: Option<i32>,
    pub elderly_age_points: Option<i32>,
    pub heart_or_respiratory_failure_points: Option<i32>,
    pub acute_mi_or_ischaemic_stroke_points: Option<i32>,
    pub acute_infection_or_rheumatological_points: Option<i32>,
    pub obesity_points: Option<i32>,
    pub ongoing_hormonal_treatment_points: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub prophylaxis_recommendation: String,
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
            "INSERT INTO padua_venous_thromboembolism_risk_assessment_grades \
            (padua_venous_thromboembolism_risk_assessment_id, active_cancer_points, \
            previous_vte_points, reduced_mobility_points, known_thrombophilia_points, \
            recent_trauma_or_surgery_points, elderly_age_points, \
            heart_or_respiratory_failure_points, acute_mi_or_ischaemic_stroke_points, \
            acute_infection_or_rheumatological_points, obesity_points, \
            ongoing_hormonal_treatment_points, total_score, risk_band, \
            prophylaxis_recommendation, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, \
            COALESCE($17, FALSE), COALESCE($18, '[]')) RETURNING *",
        )
        .bind(self.padua_venous_thromboembolism_risk_assessment_id)
        .bind(self.active_cancer_points)
        .bind(self.previous_vte_points)
        .bind(self.reduced_mobility_points)
        .bind(self.known_thrombophilia_points)
        .bind(self.recent_trauma_or_surgery_points)
        .bind(self.elderly_age_points)
        .bind(self.heart_or_respiratory_failure_points)
        .bind(self.acute_mi_or_ischaemic_stroke_points)
        .bind(self.acute_infection_or_rheumatological_points)
        .bind(self.obesity_points)
        .bind(self.ongoing_hormonal_treatment_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.prophylaxis_recommendation)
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
            "UPDATE padua_venous_thromboembolism_risk_assessment_grades SET \
            padua_venous_thromboembolism_risk_assessment_id = $2, active_cancer_points = \
            $3, previous_vte_points = $4, reduced_mobility_points = $5, \
            known_thrombophilia_points = $6, recent_trauma_or_surgery_points = $7, \
            elderly_age_points = $8, heart_or_respiratory_failure_points = $9, \
            acute_mi_or_ischaemic_stroke_points = $10, \
            acute_infection_or_rheumatological_points = $11, obesity_points = $12, \
            ongoing_hormonal_treatment_points = $13, total_score = $14, risk_band = $15, \
            prophylaxis_recommendation = $16, graded_at = $17, provisional = \
            COALESCE($18, provisional), missing_items = COALESCE($19, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(self.padua_venous_thromboembolism_risk_assessment_id)
        .bind(self.active_cancer_points)
        .bind(self.previous_vte_points)
        .bind(self.reduced_mobility_points)
        .bind(self.known_thrombophilia_points)
        .bind(self.recent_trauma_or_surgery_points)
        .bind(self.elderly_age_points)
        .bind(self.heart_or_respiratory_failure_points)
        .bind(self.acute_mi_or_ischaemic_stroke_points)
        .bind(self.acute_infection_or_rheumatological_points)
        .bind(self.obesity_points)
        .bind(self.ongoing_hormonal_treatment_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.prophylaxis_recommendation)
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
    pub padua_venous_thromboembolism_risk_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub active_cancer_points: PatchNullable<i32>,
    #[serde(default)]
    pub previous_vte_points: PatchNullable<i32>,
    #[serde(default)]
    pub reduced_mobility_points: PatchNullable<i32>,
    #[serde(default)]
    pub known_thrombophilia_points: PatchNullable<i32>,
    #[serde(default)]
    pub recent_trauma_or_surgery_points: PatchNullable<i32>,
    #[serde(default)]
    pub elderly_age_points: PatchNullable<i32>,
    #[serde(default)]
    pub heart_or_respiratory_failure_points: PatchNullable<i32>,
    #[serde(default)]
    pub acute_mi_or_ischaemic_stroke_points: PatchNullable<i32>,
    #[serde(default)]
    pub acute_infection_or_rheumatological_points: PatchNullable<i32>,
    #[serde(default)]
    pub obesity_points: PatchNullable<i32>,
    #[serde(default)]
    pub ongoing_hormonal_treatment_points: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub prophylaxis_recommendation: PatchValue<String>,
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
            padua_venous_thromboembolism_risk_assessment_id: self.padua_venous_thromboembolism_risk_assessment_id.apply(current.padua_venous_thromboembolism_risk_assessment_id),
            active_cancer_points: self.active_cancer_points.apply(current.active_cancer_points),
            previous_vte_points: self.previous_vte_points.apply(current.previous_vte_points),
            reduced_mobility_points: self.reduced_mobility_points.apply(current.reduced_mobility_points),
            known_thrombophilia_points: self.known_thrombophilia_points.apply(current.known_thrombophilia_points),
            recent_trauma_or_surgery_points: self.recent_trauma_or_surgery_points.apply(current.recent_trauma_or_surgery_points),
            elderly_age_points: self.elderly_age_points.apply(current.elderly_age_points),
            heart_or_respiratory_failure_points: self.heart_or_respiratory_failure_points.apply(current.heart_or_respiratory_failure_points),
            acute_mi_or_ischaemic_stroke_points: self.acute_mi_or_ischaemic_stroke_points.apply(current.acute_mi_or_ischaemic_stroke_points),
            acute_infection_or_rheumatological_points: self.acute_infection_or_rheumatological_points.apply(current.acute_infection_or_rheumatological_points),
            obesity_points: self.obesity_points.apply(current.obesity_points),
            ongoing_hormonal_treatment_points: self.ongoing_hormonal_treatment_points.apply(current.ongoing_hormonal_treatment_points),
            total_score: self.total_score.apply(current.total_score),
            risk_band: self.risk_band.apply(current.risk_band),
            prophylaxis_recommendation: self.prophylaxis_recommendation.apply(current.prophylaxis_recommendation),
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
        .prefix("api/padua-venous-thromboembolism-risk-assessment/padua_venous_thromboembolism_risk_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
