#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::dietic_assessment_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub dietic_assessment_id: Uuid,
    pub must_bmi_score: Option<i32>,
    pub must_weight_loss_score: Option<i32>,
    pub must_acute_disease_score: Option<i32>,
    pub must_score: Option<i32>,
    pub computed_must_risk: String,
    pub final_must_risk: String,
    pub must_is_estimated: bool,
    pub glim_phenotypic_criteria: String,
    pub glim_etiologic_criteria: String,
    pub glim_diagnosis: String,
    pub nrs_2002_score: Option<i32>,
    pub sarcf_score: Option<i32>,
    pub scoff_score: Option<i32>,
    pub refeeding_risk: String,
    pub energy_requirement_kcal: Option<i32>,
    pub protein_requirement_g: Option<i32>,
    pub computed_composite_risk: String,
    pub final_composite_risk: String,
    pub override_reason: String,
    pub recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub dietitian_notes: String,
    pub signed_by_name: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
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
            "INSERT INTO dietic_assessment_grades (dietic_assessment_id, must_bmi_score, \
            must_weight_loss_score, must_acute_disease_score, must_score, \
            computed_must_risk, final_must_risk, must_is_estimated, \
            glim_phenotypic_criteria, glim_etiologic_criteria, glim_diagnosis, \
            nrs_2002_score, sarcf_score, scoff_score, refeeding_risk, \
            energy_requirement_kcal, protein_requirement_g, computed_composite_risk, \
            final_composite_risk, override_reason, recommendation, dietitian_notes, \
            signed_by_name, signed_at, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, COALESCE($26, FALSE), COALESCE($27, \
            '[]')) RETURNING *",
        )
        .bind(self.dietic_assessment_id)
        .bind(self.must_bmi_score)
        .bind(self.must_weight_loss_score)
        .bind(self.must_acute_disease_score)
        .bind(self.must_score)
        .bind(&self.computed_must_risk)
        .bind(&self.final_must_risk)
        .bind(self.must_is_estimated)
        .bind(&self.glim_phenotypic_criteria)
        .bind(&self.glim_etiologic_criteria)
        .bind(&self.glim_diagnosis)
        .bind(self.nrs_2002_score)
        .bind(self.sarcf_score)
        .bind(self.scoff_score)
        .bind(&self.refeeding_risk)
        .bind(self.energy_requirement_kcal)
        .bind(self.protein_requirement_g)
        .bind(&self.computed_composite_risk)
        .bind(&self.final_composite_risk)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.dietitian_notes)
        .bind(&self.signed_by_name)
        .bind(self.signed_at)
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
            "UPDATE dietic_assessment_grades SET dietic_assessment_id = $2, \
            must_bmi_score = $3, must_weight_loss_score = $4, must_acute_disease_score = \
            $5, must_score = $6, computed_must_risk = $7, final_must_risk = $8, \
            must_is_estimated = $9, glim_phenotypic_criteria = $10, \
            glim_etiologic_criteria = $11, glim_diagnosis = $12, nrs_2002_score = $13, \
            sarcf_score = $14, scoff_score = $15, refeeding_risk = $16, \
            energy_requirement_kcal = $17, protein_requirement_g = $18, \
            computed_composite_risk = $19, final_composite_risk = $20, override_reason = \
            $21, recommendation = $22, dietitian_notes = $23, signed_by_name = $24, \
            signed_at = $25, graded_at = $26, provisional = COALESCE($27, provisional), \
            missing_items = COALESCE($28, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(self.dietic_assessment_id)
        .bind(self.must_bmi_score)
        .bind(self.must_weight_loss_score)
        .bind(self.must_acute_disease_score)
        .bind(self.must_score)
        .bind(&self.computed_must_risk)
        .bind(&self.final_must_risk)
        .bind(self.must_is_estimated)
        .bind(&self.glim_phenotypic_criteria)
        .bind(&self.glim_etiologic_criteria)
        .bind(&self.glim_diagnosis)
        .bind(self.nrs_2002_score)
        .bind(self.sarcf_score)
        .bind(self.scoff_score)
        .bind(&self.refeeding_risk)
        .bind(self.energy_requirement_kcal)
        .bind(self.protein_requirement_g)
        .bind(&self.computed_composite_risk)
        .bind(&self.final_composite_risk)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.dietitian_notes)
        .bind(&self.signed_by_name)
        .bind(self.signed_at)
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
    pub dietic_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub must_bmi_score: PatchNullable<i32>,
    #[serde(default)]
    pub must_weight_loss_score: PatchNullable<i32>,
    #[serde(default)]
    pub must_acute_disease_score: PatchNullable<i32>,
    #[serde(default)]
    pub must_score: PatchNullable<i32>,
    #[serde(default)]
    pub computed_must_risk: PatchValue<String>,
    #[serde(default)]
    pub final_must_risk: PatchValue<String>,
    #[serde(default)]
    pub must_is_estimated: PatchValue<bool>,
    #[serde(default)]
    pub glim_phenotypic_criteria: PatchValue<String>,
    #[serde(default)]
    pub glim_etiologic_criteria: PatchValue<String>,
    #[serde(default)]
    pub glim_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub nrs_2002_score: PatchNullable<i32>,
    #[serde(default)]
    pub sarcf_score: PatchNullable<i32>,
    #[serde(default)]
    pub scoff_score: PatchNullable<i32>,
    #[serde(default)]
    pub refeeding_risk: PatchValue<String>,
    #[serde(default)]
    pub energy_requirement_kcal: PatchNullable<i32>,
    #[serde(default)]
    pub protein_requirement_g: PatchNullable<i32>,
    #[serde(default)]
    pub computed_composite_risk: PatchValue<String>,
    #[serde(default)]
    pub final_composite_risk: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub dietitian_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by_name: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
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
            dietic_assessment_id: self.dietic_assessment_id.apply(current.dietic_assessment_id),
            must_bmi_score: self.must_bmi_score.apply(current.must_bmi_score),
            must_weight_loss_score: self.must_weight_loss_score.apply(current.must_weight_loss_score),
            must_acute_disease_score: self.must_acute_disease_score.apply(current.must_acute_disease_score),
            must_score: self.must_score.apply(current.must_score),
            computed_must_risk: self.computed_must_risk.apply(current.computed_must_risk),
            final_must_risk: self.final_must_risk.apply(current.final_must_risk),
            must_is_estimated: self.must_is_estimated.apply(current.must_is_estimated),
            glim_phenotypic_criteria: self.glim_phenotypic_criteria.apply(current.glim_phenotypic_criteria),
            glim_etiologic_criteria: self.glim_etiologic_criteria.apply(current.glim_etiologic_criteria),
            glim_diagnosis: self.glim_diagnosis.apply(current.glim_diagnosis),
            nrs_2002_score: self.nrs_2002_score.apply(current.nrs_2002_score),
            sarcf_score: self.sarcf_score.apply(current.sarcf_score),
            scoff_score: self.scoff_score.apply(current.scoff_score),
            refeeding_risk: self.refeeding_risk.apply(current.refeeding_risk),
            energy_requirement_kcal: self.energy_requirement_kcal.apply(current.energy_requirement_kcal),
            protein_requirement_g: self.protein_requirement_g.apply(current.protein_requirement_g),
            computed_composite_risk: self.computed_composite_risk.apply(current.computed_composite_risk),
            final_composite_risk: self.final_composite_risk.apply(current.final_composite_risk),
            override_reason: self.override_reason.apply(current.override_reason),
            recommendation: self.recommendation.apply(current.recommendation),
            dietitian_notes: self.dietitian_notes.apply(current.dietitian_notes),
            signed_by_name: self.signed_by_name.apply(current.signed_by_name),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/dietic-assessment/dietic_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
