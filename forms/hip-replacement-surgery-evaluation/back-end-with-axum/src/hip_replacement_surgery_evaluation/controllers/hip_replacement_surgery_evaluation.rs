#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hip_replacement_surgery_evaluations::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_time: Option<String>,
    pub site_name: String,
    pub affected_side: String,
    pub symptom_duration_months: Option<i32>,
    pub pain_at_rest_0_10: Option<i32>,
    pub pain_on_activity_0_10: Option<i32>,
    pub night_pain: String,
    pub prior_hip_surgery: String,
    #[validate(length(max = TEXT_MAX))]
    pub prior_hip_surgery_detail: String,
    pub prior_injury_or_dysplasia_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub prior_injury_or_dysplasia_detail: String,
    pub ohs_pain_severity: Option<i32>,
    pub ohs_washing_and_drying: Option<i32>,
    pub ohs_transport: Option<i32>,
    pub ohs_dressing_socks: Option<i32>,
    pub ohs_shopping: Option<i32>,
    pub ohs_walking_pain: Option<i32>,
    pub ohs_limping: Option<i32>,
    pub ohs_standing_from_chair: Option<i32>,
    pub ohs_night_pain: Option<i32>,
    pub ohs_work_interference: Option<i32>,
    pub ohs_sudden_pain: Option<i32>,
    pub ohs_stairs: Option<i32>,
    pub walking_distance_before_pain: String,
    pub shoes_and_socks_difficulty: String,
    pub walking_aid_use: String,
    pub limp_present: String,
    pub antalgic_gait: String,
    pub trendelenburg_sign: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub leg_length_discrepancy_as_cm: Option<f64>,
    pub flexion_degrees: Option<i32>,
    pub internal_rotation_degrees: Option<i32>,
    pub external_rotation_degrees: Option<i32>,
    pub abduction_degrees: Option<i32>,
    pub adduction_degrees: Option<i32>,
    pub fixed_flexion_deformity_present: String,
    pub hip_abductor_strength_mrc: Option<i32>,
    pub joint_stability: String,
    pub tenderness_site: String,
    pub weight_bearing_xray_performed: String,
    pub kellgren_lawrence_grade: Option<i32>,
    pub joint_space_narrowing: String,
    pub subchondral_sclerosis_or_cysts_present: String,
    pub mri_performed: String,
    #[validate(length(max = TEXT_MAX))]
    pub mri_findings: String,
    pub ct_performed: String,
    pub ct_indication: String,
    pub physiotherapy_tried: String,
    pub physiotherapy_duration_weeks: Option<i32>,
    pub weight_management_advice_given: String,
    pub steroid_injection_given: String,
    pub steroid_injection_count: Option<i32>,
    pub steroid_injection_response: String,
    pub analgesic_trial_given: String,
    pub analgesic_trial_response: String,
    pub walking_aid_trial: String,
    pub conservative_measures_exhausted: String,
    pub diabetes_controlled: String,
    pub cardiac_disease_present: String,
    pub bleeding_disorder_or_anticoagulant_use: String,
    pub smoking_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub general_fitness_note: String,
    pub full_blood_count_done: String,
    pub renal_function_done: String,
    pub clotting_or_inr_done: String,
    pub ecg_done: String,
    pub mrsa_screen_done: String,
    pub urinalysis_done: String,
    pub risks_and_benefits_discussed: String,
    pub realistic_expectations_discussed: String,
    pub patient_decision_aid_given: String,
    pub interpreter_required: String,
    pub interpreter_language: String,
    pub recommendation: String,
    #[validate(custom(function = "plausible_date"))]
    pub target_list_date: Option<Date>,
    pub responsible_surgeon: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hip_replacement_surgery_evaluations (patient_id, clinician_id, \
            status, assessment_date, assessment_time, site_name, affected_side, \
            symptom_duration_months, pain_at_rest_0_10, pain_on_activity_0_10, \
            night_pain, prior_hip_surgery, prior_hip_surgery_detail, \
            prior_injury_or_dysplasia_history, prior_injury_or_dysplasia_detail, \
            ohs_pain_severity, ohs_washing_and_drying, ohs_transport, \
            ohs_dressing_socks, ohs_shopping, ohs_walking_pain, ohs_limping, \
            ohs_standing_from_chair, ohs_night_pain, ohs_work_interference, ohs_sudden_pain, \
            ohs_stairs, walking_distance_before_pain, shoes_and_socks_difficulty, \
            walking_aid_use, limp_present, antalgic_gait, trendelenburg_sign, \
            leg_length_discrepancy_as_cm, flexion_degrees, internal_rotation_degrees, \
            external_rotation_degrees, abduction_degrees, adduction_degrees, \
            fixed_flexion_deformity_present, hip_abductor_strength_mrc, joint_stability, \
            tenderness_site, weight_bearing_xray_performed, kellgren_lawrence_grade, \
            joint_space_narrowing, subchondral_sclerosis_or_cysts_present, \
            mri_performed, mri_findings, ct_performed, ct_indication, \
            physiotherapy_tried, physiotherapy_duration_weeks, \
            weight_management_advice_given, steroid_injection_given, \
            steroid_injection_count, steroid_injection_response, analgesic_trial_given, \
            analgesic_trial_response, walking_aid_trial, \
            conservative_measures_exhausted, diabetes_controlled, \
            cardiac_disease_present, bleeding_disorder_or_anticoagulant_use, \
            smoking_status, general_fitness_note, full_blood_count_done, \
            renal_function_done, clotting_or_inr_done, ecg_done, mrsa_screen_done, \
            urinalysis_done, risks_and_benefits_discussed, \
            realistic_expectations_discussed, patient_decision_aid_given, \
            interpreter_required, interpreter_language, recommendation, \
            target_list_date, responsible_surgeon, additional_notes) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, \
            $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, \
            $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, \
            $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, \
            $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, $79, \
            $80, $81) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.affected_side)
        .bind(self.symptom_duration_months)
        .bind(self.pain_at_rest_0_10)
        .bind(self.pain_on_activity_0_10)
        .bind(&self.night_pain)
        .bind(&self.prior_hip_surgery)
        .bind(&self.prior_hip_surgery_detail)
        .bind(&self.prior_injury_or_dysplasia_history)
        .bind(&self.prior_injury_or_dysplasia_detail)
        .bind(self.ohs_pain_severity)
        .bind(self.ohs_washing_and_drying)
        .bind(self.ohs_transport)
        .bind(self.ohs_dressing_socks)
        .bind(self.ohs_shopping)
        .bind(self.ohs_walking_pain)
        .bind(self.ohs_limping)
        .bind(self.ohs_standing_from_chair)
        .bind(self.ohs_night_pain)
        .bind(self.ohs_work_interference)
        .bind(self.ohs_sudden_pain)
        .bind(self.ohs_stairs)
        .bind(&self.walking_distance_before_pain)
        .bind(&self.shoes_and_socks_difficulty)
        .bind(&self.walking_aid_use)
        .bind(&self.limp_present)
        .bind(&self.antalgic_gait)
        .bind(&self.trendelenburg_sign)
        .bind(self.leg_length_discrepancy_as_cm)
        .bind(self.flexion_degrees)
        .bind(self.internal_rotation_degrees)
        .bind(self.external_rotation_degrees)
        .bind(self.abduction_degrees)
        .bind(self.adduction_degrees)
        .bind(&self.fixed_flexion_deformity_present)
        .bind(self.hip_abductor_strength_mrc)
        .bind(&self.joint_stability)
        .bind(&self.tenderness_site)
        .bind(&self.weight_bearing_xray_performed)
        .bind(self.kellgren_lawrence_grade)
        .bind(&self.joint_space_narrowing)
        .bind(&self.subchondral_sclerosis_or_cysts_present)
        .bind(&self.mri_performed)
        .bind(&self.mri_findings)
        .bind(&self.ct_performed)
        .bind(&self.ct_indication)
        .bind(&self.physiotherapy_tried)
        .bind(self.physiotherapy_duration_weeks)
        .bind(&self.weight_management_advice_given)
        .bind(&self.steroid_injection_given)
        .bind(self.steroid_injection_count)
        .bind(&self.steroid_injection_response)
        .bind(&self.analgesic_trial_given)
        .bind(&self.analgesic_trial_response)
        .bind(&self.walking_aid_trial)
        .bind(&self.conservative_measures_exhausted)
        .bind(&self.diabetes_controlled)
        .bind(&self.cardiac_disease_present)
        .bind(&self.bleeding_disorder_or_anticoagulant_use)
        .bind(&self.smoking_status)
        .bind(&self.general_fitness_note)
        .bind(&self.full_blood_count_done)
        .bind(&self.renal_function_done)
        .bind(&self.clotting_or_inr_done)
        .bind(&self.ecg_done)
        .bind(&self.mrsa_screen_done)
        .bind(&self.urinalysis_done)
        .bind(&self.risks_and_benefits_discussed)
        .bind(&self.realistic_expectations_discussed)
        .bind(&self.patient_decision_aid_given)
        .bind(&self.interpreter_required)
        .bind(&self.interpreter_language)
        .bind(&self.recommendation)
        .bind(self.target_list_date)
        .bind(&self.responsible_surgeon)
        .bind(&self.additional_notes)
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
            "UPDATE hip_replacement_surgery_evaluations SET patient_id = $2, clinician_id \
            = $3, status = $4, assessment_date = $5, assessment_time = $6, site_name = \
            $7, affected_side = $8, symptom_duration_months = $9, pain_at_rest_0_10 = \
            $10, pain_on_activity_0_10 = $11, night_pain = $12, prior_hip_surgery = $13, \
            prior_hip_surgery_detail = $14, prior_injury_or_dysplasia_history = $15, \
            prior_injury_or_dysplasia_detail = $16, ohs_pain_severity = $17, \
            ohs_washing_and_drying = $18, ohs_transport = $19, ohs_dressing_socks = $20, \
            ohs_shopping = $21, ohs_walking_pain = $22, ohs_limping = $23, ohs_standing_from_chair \
            = $24, ohs_night_pain = $25, ohs_work_interference = $26, ohs_sudden_pain = \
            $27, ohs_stairs = $28, walking_distance_before_pain = $29, \
            shoes_and_socks_difficulty = $30, walking_aid_use = $31, limp_present = $32, \
            antalgic_gait = $33, trendelenburg_sign = $34, leg_length_discrepancy_as_cm \
            = $35, flexion_degrees = $36, internal_rotation_degrees = $37, \
            external_rotation_degrees = $38, abduction_degrees = $39, adduction_degrees \
            = $40, fixed_flexion_deformity_present = $41, hip_abductor_strength_mrc = \
            $42, joint_stability = $43, tenderness_site = $44, \
            weight_bearing_xray_performed = $45, kellgren_lawrence_grade = $46, \
            joint_space_narrowing = $47, subchondral_sclerosis_or_cysts_present = $48, \
            mri_performed = $49, mri_findings = $50, ct_performed = $51, ct_indication = \
            $52, physiotherapy_tried = $53, physiotherapy_duration_weeks = $54, \
            weight_management_advice_given = $55, steroid_injection_given = $56, \
            steroid_injection_count = $57, steroid_injection_response = $58, \
            analgesic_trial_given = $59, analgesic_trial_response = $60, \
            walking_aid_trial = $61, conservative_measures_exhausted = $62, \
            diabetes_controlled = $63, cardiac_disease_present = $64, \
            bleeding_disorder_or_anticoagulant_use = $65, smoking_status = $66, \
            general_fitness_note = $67, full_blood_count_done = $68, renal_function_done \
            = $69, clotting_or_inr_done = $70, ecg_done = $71, mrsa_screen_done = $72, \
            urinalysis_done = $73, risks_and_benefits_discussed = $74, \
            realistic_expectations_discussed = $75, patient_decision_aid_given = $76, \
            interpreter_required = $77, interpreter_language = $78, recommendation = \
            $79, target_list_date = $80, responsible_surgeon = $81, additional_notes = \
            $82, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($83::timestamptz IS NULL OR updated_at = $83) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.affected_side)
        .bind(self.symptom_duration_months)
        .bind(self.pain_at_rest_0_10)
        .bind(self.pain_on_activity_0_10)
        .bind(&self.night_pain)
        .bind(&self.prior_hip_surgery)
        .bind(&self.prior_hip_surgery_detail)
        .bind(&self.prior_injury_or_dysplasia_history)
        .bind(&self.prior_injury_or_dysplasia_detail)
        .bind(self.ohs_pain_severity)
        .bind(self.ohs_washing_and_drying)
        .bind(self.ohs_transport)
        .bind(self.ohs_dressing_socks)
        .bind(self.ohs_shopping)
        .bind(self.ohs_walking_pain)
        .bind(self.ohs_limping)
        .bind(self.ohs_standing_from_chair)
        .bind(self.ohs_night_pain)
        .bind(self.ohs_work_interference)
        .bind(self.ohs_sudden_pain)
        .bind(self.ohs_stairs)
        .bind(&self.walking_distance_before_pain)
        .bind(&self.shoes_and_socks_difficulty)
        .bind(&self.walking_aid_use)
        .bind(&self.limp_present)
        .bind(&self.antalgic_gait)
        .bind(&self.trendelenburg_sign)
        .bind(self.leg_length_discrepancy_as_cm)
        .bind(self.flexion_degrees)
        .bind(self.internal_rotation_degrees)
        .bind(self.external_rotation_degrees)
        .bind(self.abduction_degrees)
        .bind(self.adduction_degrees)
        .bind(&self.fixed_flexion_deformity_present)
        .bind(self.hip_abductor_strength_mrc)
        .bind(&self.joint_stability)
        .bind(&self.tenderness_site)
        .bind(&self.weight_bearing_xray_performed)
        .bind(self.kellgren_lawrence_grade)
        .bind(&self.joint_space_narrowing)
        .bind(&self.subchondral_sclerosis_or_cysts_present)
        .bind(&self.mri_performed)
        .bind(&self.mri_findings)
        .bind(&self.ct_performed)
        .bind(&self.ct_indication)
        .bind(&self.physiotherapy_tried)
        .bind(self.physiotherapy_duration_weeks)
        .bind(&self.weight_management_advice_given)
        .bind(&self.steroid_injection_given)
        .bind(self.steroid_injection_count)
        .bind(&self.steroid_injection_response)
        .bind(&self.analgesic_trial_given)
        .bind(&self.analgesic_trial_response)
        .bind(&self.walking_aid_trial)
        .bind(&self.conservative_measures_exhausted)
        .bind(&self.diabetes_controlled)
        .bind(&self.cardiac_disease_present)
        .bind(&self.bleeding_disorder_or_anticoagulant_use)
        .bind(&self.smoking_status)
        .bind(&self.general_fitness_note)
        .bind(&self.full_blood_count_done)
        .bind(&self.renal_function_done)
        .bind(&self.clotting_or_inr_done)
        .bind(&self.ecg_done)
        .bind(&self.mrsa_screen_done)
        .bind(&self.urinalysis_done)
        .bind(&self.risks_and_benefits_discussed)
        .bind(&self.realistic_expectations_discussed)
        .bind(&self.patient_decision_aid_given)
        .bind(&self.interpreter_required)
        .bind(&self.interpreter_language)
        .bind(&self.recommendation)
        .bind(self.target_list_date)
        .bind(&self.responsible_surgeon)
        .bind(&self.additional_notes)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_time: PatchNullable<String>,
    #[serde(default)]
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub affected_side: PatchValue<String>,
    #[serde(default)]
    pub symptom_duration_months: PatchNullable<i32>,
    #[serde(default)]
    pub pain_at_rest_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub pain_on_activity_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub night_pain: PatchValue<String>,
    #[serde(default)]
    pub prior_hip_surgery: PatchValue<String>,
    #[serde(default)]
    pub prior_hip_surgery_detail: PatchValue<String>,
    #[serde(default)]
    pub prior_injury_or_dysplasia_history: PatchValue<String>,
    #[serde(default)]
    pub prior_injury_or_dysplasia_detail: PatchValue<String>,
    #[serde(default)]
    pub ohs_pain_severity: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_washing_and_drying: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_transport: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_dressing_socks: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_shopping: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_walking_pain: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_limping: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_standing_from_chair: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_night_pain: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_work_interference: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_sudden_pain: PatchNullable<i32>,
    #[serde(default)]
    pub ohs_stairs: PatchNullable<i32>,
    #[serde(default)]
    pub walking_distance_before_pain: PatchValue<String>,
    #[serde(default)]
    pub shoes_and_socks_difficulty: PatchValue<String>,
    #[serde(default)]
    pub walking_aid_use: PatchValue<String>,
    #[serde(default)]
    pub limp_present: PatchValue<String>,
    #[serde(default)]
    pub antalgic_gait: PatchValue<String>,
    #[serde(default)]
    pub trendelenburg_sign: PatchValue<String>,
    #[serde(default)]
    pub leg_length_discrepancy_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub flexion_degrees: PatchNullable<i32>,
    #[serde(default)]
    pub internal_rotation_degrees: PatchNullable<i32>,
    #[serde(default)]
    pub external_rotation_degrees: PatchNullable<i32>,
    #[serde(default)]
    pub abduction_degrees: PatchNullable<i32>,
    #[serde(default)]
    pub adduction_degrees: PatchNullable<i32>,
    #[serde(default)]
    pub fixed_flexion_deformity_present: PatchValue<String>,
    #[serde(default)]
    pub hip_abductor_strength_mrc: PatchNullable<i32>,
    #[serde(default)]
    pub joint_stability: PatchValue<String>,
    #[serde(default)]
    pub tenderness_site: PatchValue<String>,
    #[serde(default)]
    pub weight_bearing_xray_performed: PatchValue<String>,
    #[serde(default)]
    pub kellgren_lawrence_grade: PatchNullable<i32>,
    #[serde(default)]
    pub joint_space_narrowing: PatchValue<String>,
    #[serde(default)]
    pub subchondral_sclerosis_or_cysts_present: PatchValue<String>,
    #[serde(default)]
    pub mri_performed: PatchValue<String>,
    #[serde(default)]
    pub mri_findings: PatchValue<String>,
    #[serde(default)]
    pub ct_performed: PatchValue<String>,
    #[serde(default)]
    pub ct_indication: PatchValue<String>,
    #[serde(default)]
    pub physiotherapy_tried: PatchValue<String>,
    #[serde(default)]
    pub physiotherapy_duration_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub weight_management_advice_given: PatchValue<String>,
    #[serde(default)]
    pub steroid_injection_given: PatchValue<String>,
    #[serde(default)]
    pub steroid_injection_count: PatchNullable<i32>,
    #[serde(default)]
    pub steroid_injection_response: PatchValue<String>,
    #[serde(default)]
    pub analgesic_trial_given: PatchValue<String>,
    #[serde(default)]
    pub analgesic_trial_response: PatchValue<String>,
    #[serde(default)]
    pub walking_aid_trial: PatchValue<String>,
    #[serde(default)]
    pub conservative_measures_exhausted: PatchValue<String>,
    #[serde(default)]
    pub diabetes_controlled: PatchValue<String>,
    #[serde(default)]
    pub cardiac_disease_present: PatchValue<String>,
    #[serde(default)]
    pub bleeding_disorder_or_anticoagulant_use: PatchValue<String>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub general_fitness_note: PatchValue<String>,
    #[serde(default)]
    pub full_blood_count_done: PatchValue<String>,
    #[serde(default)]
    pub renal_function_done: PatchValue<String>,
    #[serde(default)]
    pub clotting_or_inr_done: PatchValue<String>,
    #[serde(default)]
    pub ecg_done: PatchValue<String>,
    #[serde(default)]
    pub mrsa_screen_done: PatchValue<String>,
    #[serde(default)]
    pub urinalysis_done: PatchValue<String>,
    #[serde(default)]
    pub risks_and_benefits_discussed: PatchValue<String>,
    #[serde(default)]
    pub realistic_expectations_discussed: PatchValue<String>,
    #[serde(default)]
    pub patient_decision_aid_given: PatchValue<String>,
    #[serde(default)]
    pub interpreter_required: PatchValue<String>,
    #[serde(default)]
    pub interpreter_language: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub target_list_date: PatchNullable<Date>,
    #[serde(default)]
    pub responsible_surgeon: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            site_name: self.site_name.apply(current.site_name),
            affected_side: self.affected_side.apply(current.affected_side),
            symptom_duration_months: self.symptom_duration_months.apply(current.symptom_duration_months),
            pain_at_rest_0_10: self.pain_at_rest_0_10.apply(current.pain_at_rest_0_10),
            pain_on_activity_0_10: self.pain_on_activity_0_10.apply(current.pain_on_activity_0_10),
            night_pain: self.night_pain.apply(current.night_pain),
            prior_hip_surgery: self.prior_hip_surgery.apply(current.prior_hip_surgery),
            prior_hip_surgery_detail: self.prior_hip_surgery_detail.apply(current.prior_hip_surgery_detail),
            prior_injury_or_dysplasia_history: self.prior_injury_or_dysplasia_history.apply(current.prior_injury_or_dysplasia_history),
            prior_injury_or_dysplasia_detail: self.prior_injury_or_dysplasia_detail.apply(current.prior_injury_or_dysplasia_detail),
            ohs_pain_severity: self.ohs_pain_severity.apply(current.ohs_pain_severity),
            ohs_washing_and_drying: self.ohs_washing_and_drying.apply(current.ohs_washing_and_drying),
            ohs_transport: self.ohs_transport.apply(current.ohs_transport),
            ohs_dressing_socks: self.ohs_dressing_socks.apply(current.ohs_dressing_socks),
            ohs_shopping: self.ohs_shopping.apply(current.ohs_shopping),
            ohs_walking_pain: self.ohs_walking_pain.apply(current.ohs_walking_pain),
            ohs_limping: self.ohs_limping.apply(current.ohs_limping),
            ohs_standing_from_chair: self.ohs_standing_from_chair.apply(current.ohs_standing_from_chair),
            ohs_night_pain: self.ohs_night_pain.apply(current.ohs_night_pain),
            ohs_work_interference: self.ohs_work_interference.apply(current.ohs_work_interference),
            ohs_sudden_pain: self.ohs_sudden_pain.apply(current.ohs_sudden_pain),
            ohs_stairs: self.ohs_stairs.apply(current.ohs_stairs),
            walking_distance_before_pain: self.walking_distance_before_pain.apply(current.walking_distance_before_pain),
            shoes_and_socks_difficulty: self.shoes_and_socks_difficulty.apply(current.shoes_and_socks_difficulty),
            walking_aid_use: self.walking_aid_use.apply(current.walking_aid_use),
            limp_present: self.limp_present.apply(current.limp_present),
            antalgic_gait: self.antalgic_gait.apply(current.antalgic_gait),
            trendelenburg_sign: self.trendelenburg_sign.apply(current.trendelenburg_sign),
            leg_length_discrepancy_as_cm: self.leg_length_discrepancy_as_cm.apply(current.leg_length_discrepancy_as_cm),
            flexion_degrees: self.flexion_degrees.apply(current.flexion_degrees),
            internal_rotation_degrees: self.internal_rotation_degrees.apply(current.internal_rotation_degrees),
            external_rotation_degrees: self.external_rotation_degrees.apply(current.external_rotation_degrees),
            abduction_degrees: self.abduction_degrees.apply(current.abduction_degrees),
            adduction_degrees: self.adduction_degrees.apply(current.adduction_degrees),
            fixed_flexion_deformity_present: self.fixed_flexion_deformity_present.apply(current.fixed_flexion_deformity_present),
            hip_abductor_strength_mrc: self.hip_abductor_strength_mrc.apply(current.hip_abductor_strength_mrc),
            joint_stability: self.joint_stability.apply(current.joint_stability),
            tenderness_site: self.tenderness_site.apply(current.tenderness_site),
            weight_bearing_xray_performed: self.weight_bearing_xray_performed.apply(current.weight_bearing_xray_performed),
            kellgren_lawrence_grade: self.kellgren_lawrence_grade.apply(current.kellgren_lawrence_grade),
            joint_space_narrowing: self.joint_space_narrowing.apply(current.joint_space_narrowing),
            subchondral_sclerosis_or_cysts_present: self.subchondral_sclerosis_or_cysts_present.apply(current.subchondral_sclerosis_or_cysts_present),
            mri_performed: self.mri_performed.apply(current.mri_performed),
            mri_findings: self.mri_findings.apply(current.mri_findings),
            ct_performed: self.ct_performed.apply(current.ct_performed),
            ct_indication: self.ct_indication.apply(current.ct_indication),
            physiotherapy_tried: self.physiotherapy_tried.apply(current.physiotherapy_tried),
            physiotherapy_duration_weeks: self.physiotherapy_duration_weeks.apply(current.physiotherapy_duration_weeks),
            weight_management_advice_given: self.weight_management_advice_given.apply(current.weight_management_advice_given),
            steroid_injection_given: self.steroid_injection_given.apply(current.steroid_injection_given),
            steroid_injection_count: self.steroid_injection_count.apply(current.steroid_injection_count),
            steroid_injection_response: self.steroid_injection_response.apply(current.steroid_injection_response),
            analgesic_trial_given: self.analgesic_trial_given.apply(current.analgesic_trial_given),
            analgesic_trial_response: self.analgesic_trial_response.apply(current.analgesic_trial_response),
            walking_aid_trial: self.walking_aid_trial.apply(current.walking_aid_trial),
            conservative_measures_exhausted: self.conservative_measures_exhausted.apply(current.conservative_measures_exhausted),
            diabetes_controlled: self.diabetes_controlled.apply(current.diabetes_controlled),
            cardiac_disease_present: self.cardiac_disease_present.apply(current.cardiac_disease_present),
            bleeding_disorder_or_anticoagulant_use: self.bleeding_disorder_or_anticoagulant_use.apply(current.bleeding_disorder_or_anticoagulant_use),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            general_fitness_note: self.general_fitness_note.apply(current.general_fitness_note),
            full_blood_count_done: self.full_blood_count_done.apply(current.full_blood_count_done),
            renal_function_done: self.renal_function_done.apply(current.renal_function_done),
            clotting_or_inr_done: self.clotting_or_inr_done.apply(current.clotting_or_inr_done),
            ecg_done: self.ecg_done.apply(current.ecg_done),
            mrsa_screen_done: self.mrsa_screen_done.apply(current.mrsa_screen_done),
            urinalysis_done: self.urinalysis_done.apply(current.urinalysis_done),
            risks_and_benefits_discussed: self.risks_and_benefits_discussed.apply(current.risks_and_benefits_discussed),
            realistic_expectations_discussed: self.realistic_expectations_discussed.apply(current.realistic_expectations_discussed),
            patient_decision_aid_given: self.patient_decision_aid_given.apply(current.patient_decision_aid_given),
            interpreter_required: self.interpreter_required.apply(current.interpreter_required),
            interpreter_language: self.interpreter_language.apply(current.interpreter_language),
            recommendation: self.recommendation.apply(current.recommendation),
            target_list_date: self.target_list_date.apply(current.target_list_date),
            responsible_surgeon: self.responsible_surgeon.apply(current.responsible_surgeon),
            additional_notes: self.additional_notes.apply(current.additional_notes),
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
        .prefix("api/hip-replacement-surgery-evaluation/hip_replacement_surgery_evaluations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
