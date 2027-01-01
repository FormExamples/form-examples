#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::echocardiogram_test_results::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub originating_request_reference: String,
    pub echo_type: String,
    #[validate(custom(function = "plausible_date"))]
    pub performed_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub reported_date: Option<Date>,
    pub report_status: String,
    pub study_quality: String,
    pub clinical_history: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub lv_ejection_fraction_percent: Option<f64>,
    pub lv_function: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub lv_internal_diameter_diastole_mm: Option<f64>,
    pub aortic_stenosis: String,
    pub aortic_regurgitation: String,
    pub mitral_stenosis: String,
    pub mitral_regurgitation: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub pulmonary_artery_systolic_pressure_mmhg: Option<f64>,
    pub lv_hypertrophy: bool,
    pub regional_wall_motion_abnormality: bool,
    pub pericardial_effusion: bool,
    pub vegetation: bool,
    pub intracardiac_thrombus: bool,
    pub normal_study: bool,
    pub findings_narrative: String,
    pub comparison_with_previous: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO echocardiogram_test_results (patient_id, clinician_id, \
            originating_request_reference, echo_type, performed_date, reported_date, \
            report_status, study_quality, clinical_history, \
            lv_ejection_fraction_percent, lv_function, lv_internal_diameter_diastole_mm, \
            aortic_stenosis, aortic_regurgitation, mitral_stenosis, \
            mitral_regurgitation, pulmonary_artery_systolic_pressure_mmhg, \
            lv_hypertrophy, regional_wall_motion_abnormality, pericardial_effusion, \
            vegetation, intracardiac_thrombus, normal_study, findings_narrative, \
            comparison_with_previous, impression, reporting_category, \
            recommended_follow_up, critical_result_communicated, reported_to) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.echo_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.report_status)
        .bind(&self.study_quality)
        .bind(&self.clinical_history)
        .bind(self.lv_ejection_fraction_percent)
        .bind(&self.lv_function)
        .bind(self.lv_internal_diameter_diastole_mm)
        .bind(&self.aortic_stenosis)
        .bind(&self.aortic_regurgitation)
        .bind(&self.mitral_stenosis)
        .bind(&self.mitral_regurgitation)
        .bind(self.pulmonary_artery_systolic_pressure_mmhg)
        .bind(self.lv_hypertrophy)
        .bind(self.regional_wall_motion_abnormality)
        .bind(self.pericardial_effusion)
        .bind(self.vegetation)
        .bind(self.intracardiac_thrombus)
        .bind(self.normal_study)
        .bind(&self.findings_narrative)
        .bind(&self.comparison_with_previous)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
            "UPDATE echocardiogram_test_results SET patient_id = $2, clinician_id = $3, \
            originating_request_reference = $4, echo_type = $5, performed_date = $6, \
            reported_date = $7, report_status = $8, study_quality = $9, clinical_history \
            = $10, lv_ejection_fraction_percent = $11, lv_function = $12, \
            lv_internal_diameter_diastole_mm = $13, aortic_stenosis = $14, \
            aortic_regurgitation = $15, mitral_stenosis = $16, mitral_regurgitation = \
            $17, pulmonary_artery_systolic_pressure_mmhg = $18, lv_hypertrophy = $19, \
            regional_wall_motion_abnormality = $20, pericardial_effusion = $21, \
            vegetation = $22, intracardiac_thrombus = $23, normal_study = $24, \
            findings_narrative = $25, comparison_with_previous = $26, impression = $27, \
            reporting_category = $28, recommended_follow_up = $29, \
            critical_result_communicated = $30, reported_to = $31, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($32::timestamptz IS NULL OR updated_at = $32) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.originating_request_reference)
        .bind(&self.echo_type)
        .bind(self.performed_date)
        .bind(self.reported_date)
        .bind(&self.report_status)
        .bind(&self.study_quality)
        .bind(&self.clinical_history)
        .bind(self.lv_ejection_fraction_percent)
        .bind(&self.lv_function)
        .bind(self.lv_internal_diameter_diastole_mm)
        .bind(&self.aortic_stenosis)
        .bind(&self.aortic_regurgitation)
        .bind(&self.mitral_stenosis)
        .bind(&self.mitral_regurgitation)
        .bind(self.pulmonary_artery_systolic_pressure_mmhg)
        .bind(self.lv_hypertrophy)
        .bind(self.regional_wall_motion_abnormality)
        .bind(self.pericardial_effusion)
        .bind(self.vegetation)
        .bind(self.intracardiac_thrombus)
        .bind(self.normal_study)
        .bind(&self.findings_narrative)
        .bind(&self.comparison_with_previous)
        .bind(&self.impression)
        .bind(&self.reporting_category)
        .bind(&self.recommended_follow_up)
        .bind(self.critical_result_communicated)
        .bind(&self.reported_to)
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
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub originating_request_reference: PatchValue<String>,
    #[serde(default)]
    pub echo_type: PatchValue<String>,
    #[serde(default)]
    pub performed_date: PatchNullable<Date>,
    #[serde(default)]
    pub reported_date: PatchNullable<Date>,
    #[serde(default)]
    pub report_status: PatchValue<String>,
    #[serde(default)]
    pub study_quality: PatchValue<String>,
    #[serde(default)]
    pub clinical_history: PatchValue<String>,
    #[serde(default)]
    pub lv_ejection_fraction_percent: PatchNullable<f64>,
    #[serde(default)]
    pub lv_function: PatchValue<String>,
    #[serde(default)]
    pub lv_internal_diameter_diastole_mm: PatchNullable<f64>,
    #[serde(default)]
    pub aortic_stenosis: PatchValue<String>,
    #[serde(default)]
    pub aortic_regurgitation: PatchValue<String>,
    #[serde(default)]
    pub mitral_stenosis: PatchValue<String>,
    #[serde(default)]
    pub mitral_regurgitation: PatchValue<String>,
    #[serde(default)]
    pub pulmonary_artery_systolic_pressure_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub lv_hypertrophy: PatchValue<bool>,
    #[serde(default)]
    pub regional_wall_motion_abnormality: PatchValue<bool>,
    #[serde(default)]
    pub pericardial_effusion: PatchValue<bool>,
    #[serde(default)]
    pub vegetation: PatchValue<bool>,
    #[serde(default)]
    pub intracardiac_thrombus: PatchValue<bool>,
    #[serde(default)]
    pub normal_study: PatchValue<bool>,
    #[serde(default)]
    pub findings_narrative: PatchValue<String>,
    #[serde(default)]
    pub comparison_with_previous: PatchValue<String>,
    #[serde(default)]
    pub impression: PatchValue<String>,
    #[serde(default)]
    pub reporting_category: PatchValue<String>,
    #[serde(default)]
    pub recommended_follow_up: PatchValue<String>,
    #[serde(default)]
    pub critical_result_communicated: PatchValue<bool>,
    #[serde(default)]
    pub reported_to: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            originating_request_reference: self.originating_request_reference.apply(current.originating_request_reference),
            echo_type: self.echo_type.apply(current.echo_type),
            performed_date: self.performed_date.apply(current.performed_date),
            reported_date: self.reported_date.apply(current.reported_date),
            report_status: self.report_status.apply(current.report_status),
            study_quality: self.study_quality.apply(current.study_quality),
            clinical_history: self.clinical_history.apply(current.clinical_history),
            lv_ejection_fraction_percent: self.lv_ejection_fraction_percent.apply(current.lv_ejection_fraction_percent),
            lv_function: self.lv_function.apply(current.lv_function),
            lv_internal_diameter_diastole_mm: self.lv_internal_diameter_diastole_mm.apply(current.lv_internal_diameter_diastole_mm),
            aortic_stenosis: self.aortic_stenosis.apply(current.aortic_stenosis),
            aortic_regurgitation: self.aortic_regurgitation.apply(current.aortic_regurgitation),
            mitral_stenosis: self.mitral_stenosis.apply(current.mitral_stenosis),
            mitral_regurgitation: self.mitral_regurgitation.apply(current.mitral_regurgitation),
            pulmonary_artery_systolic_pressure_mmhg: self.pulmonary_artery_systolic_pressure_mmhg.apply(current.pulmonary_artery_systolic_pressure_mmhg),
            lv_hypertrophy: self.lv_hypertrophy.apply(current.lv_hypertrophy),
            regional_wall_motion_abnormality: self.regional_wall_motion_abnormality.apply(current.regional_wall_motion_abnormality),
            pericardial_effusion: self.pericardial_effusion.apply(current.pericardial_effusion),
            vegetation: self.vegetation.apply(current.vegetation),
            intracardiac_thrombus: self.intracardiac_thrombus.apply(current.intracardiac_thrombus),
            normal_study: self.normal_study.apply(current.normal_study),
            findings_narrative: self.findings_narrative.apply(current.findings_narrative),
            comparison_with_previous: self.comparison_with_previous.apply(current.comparison_with_previous),
            impression: self.impression.apply(current.impression),
            reporting_category: self.reporting_category.apply(current.reporting_category),
            recommended_follow_up: self.recommended_follow_up.apply(current.recommended_follow_up),
            critical_result_communicated: self.critical_result_communicated.apply(current.critical_result_communicated),
            reported_to: self.reported_to.apply(current.reported_to),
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
        .prefix("api/echocardiogram-test-result/echocardiogram_test_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
