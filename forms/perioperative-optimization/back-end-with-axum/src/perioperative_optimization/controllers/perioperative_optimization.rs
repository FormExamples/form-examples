#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::perioperative_optimizations::Model;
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
    pub service_name: String,
    pub pathway_stage: String,
    pub assessment_mode: String,
    pub referral_source: String,
    pub planned_procedure: String,
    pub surgical_specialty: String,
    pub consultant_surgeon: String,
    #[validate(custom(function = "plausible_date"))]
    pub planned_surgery_date: Option<Date>,
    pub urgency: String,
    pub surgical_severity: String,
    pub laterality: String,
    pub anticipated_blood_loss_ml: Option<i32>,
    pub anticipated_length_of_stay_days: Option<i32>,
    pub interpreter_required: String,
    pub interpreter_language: String,
    pub condition_cardiac: String,
    pub condition_respiratory: String,
    pub condition_renal: String,
    pub condition_hepatic: String,
    pub condition_stroke: String,
    pub condition_cancer: String,
    pub condition_rheumatological: String,
    pub condition_thyroid: String,
    pub condition_other: String,
    pub previous_surgery: String,
    pub previous_surgery_detail: String,
    pub previous_anaesthetic_complication: String,
    pub previous_anaesthetic_complication_detail: String,
    pub postoperative_nausea_history: String,
    pub difficult_airway_history: String,
    pub malignant_hyperthermia_history: String,
    pub venous_thromboembolism_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_history: String,
    pub pregnancy_status: String,
    pub takes_prescription_medicines: String,
    pub takes_over_the_counter_medicines: String,
    pub takes_herbal_products: String,
    pub takes_anticoagulant: String,
    pub takes_antiplatelet: String,
    pub takes_ace_inhibitor_or_arb: String,
    pub takes_sglt2_inhibitor: String,
    pub takes_glp1_agonist: String,
    pub glp1_formulation: String,
    pub glp1_held_per_guideline: String,
    pub glp1_extended_clear_fluids_confirmed: String,
    pub glp1_gi_symptoms: String,
    pub glp1_gi_symptoms_details: String,
    pub glp1_gastric_ultrasound_performed: String,
    pub glp1_gastric_ultrasound_findings: String,
    pub takes_corticosteroid: String,
    pub takes_immunosuppressant: String,
    pub takes_hormone_therapy: String,
    pub medication_hold_plan_agreed: String,
    pub medication_hold_plan_agreed_by: String,
    pub medication_adherence: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_notes: String,
    pub has_drug_allergy: String,
    pub drug_allergy_detail: String,
    pub has_food_allergy: String,
    pub food_allergy_detail: String,
    pub has_latex_allergy: String,
    pub has_adhesive_allergy: String,
    pub has_contrast_allergy: String,
    pub allergy_severity: String,
    pub adrenaline_auto_injector: String,
    #[validate(length(max = TEXT_MAX))]
    pub allergy_notes: String,
    #[validate(custom(function = "plausible_date"))]
    pub bloods_sample_date: Option<Date>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub haemoglobin_g_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub mean_cell_volume_fl: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub ferritin_ug_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub transferrin_saturation_percent: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub vitamin_b12_ng_per_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub folate_ug_per_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub c_reactive_protein_mg_per_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub creatinine_umol_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub egfr_ml_per_min: Option<f64>,
    pub anaemia_known_cause: String,
    pub anaemia_treatment_started: String,
    pub anaemia_treatment_route: String,
    #[validate(custom(function = "plausible_date"))]
    pub anaemia_treatment_start_date: Option<Date>,
    pub previous_transfusion: String,
    pub group_and_save_done: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaemia_notes: String,
    pub diabetes_type: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub diabetes_duration_years: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub hba1c_mmol_per_mol: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub hba1c_sample_date: Option<Date>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub capillary_glucose_mmol_per_l: Option<f64>,
    pub diabetes_treatment: String,
    pub insulin_regimen: String,
    pub hypoglycaemia_awareness: String,
    pub diabetes_team_review: String,
    #[validate(custom(function = "plausible_date"))]
    pub diabetes_team_review_date: Option<Date>,
    pub foot_check_done: String,
    #[validate(length(max = TEXT_MAX))]
    pub glycaemic_notes: String,
    pub smoking_status: String,
    pub cigarettes_per_day: Option<i32>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub pack_years: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub quit_date: Option<Date>,
    pub smoking_cessation_offered: String,
    pub smoking_cessation_accepted: String,
    pub nicotine_replacement: String,
    pub vaping: String,
    #[validate(length(max = TEXT_MAX))]
    pub smoking_notes: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub alcohol_units_per_week: Option<f64>,
    pub audit_c_frequency: Option<i32>,
    pub audit_c_typical_quantity: Option<i32>,
    pub audit_c_binge_frequency: Option<i32>,
    pub alcohol_dependence_features: String,
    pub alcohol_reduction_plan_agreed: String,
    pub alcohol_services_referral: String,
    pub recreational_drug_use: String,
    pub recreational_drug_detail: String,
    #[validate(length(max = TEXT_MAX))]
    pub alcohol_notes: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub height_as_cm: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_as_kg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub body_mass_index: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub usual_weight_as_kg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub weight_loss_percent: Option<f64>,
    pub weight_loss_is_intentional: String,
    pub acutely_ill: String,
    pub no_nutritional_intake_over_5_days: String,
    pub appetite: String,
    pub oral_nutritional_supplements: String,
    pub immunonutrition: String,
    pub dietitian_referral: String,
    #[validate(length(max = TEXT_MAX))]
    pub nutrition_notes: String,
    pub usual_activity_level: String,
    pub climbs_flight_of_stairs: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub metabolic_equivalents: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub duke_activity_status_index: Option<f64>,
    pub six_minute_walk_metres: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub cpet_anaerobic_threshold: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub cpet_peak_vo2: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub grip_strength_kg: Option<f64>,
    pub prehabilitation_offered: String,
    pub prehabilitation_enrolled: String,
    pub prehabilitation_sessions_per_week: Option<i32>,
    #[validate(custom(function = "plausible_date"))]
    pub prehabilitation_start_date: Option<Date>,
    pub protein_supplementation_recommended: String,
    #[validate(length(max = TEXT_MAX))]
    pub fitness_notes: String,
    pub clinical_frailty_scale: Option<i32>,
    pub fried_weakness: String,
    pub fried_slowness: String,
    pub fried_low_physical_activity: String,
    pub fried_exhaustion: String,
    pub fried_unintentional_weight_loss: String,
    pub risk_analysis_index_score: Option<i32>,
    pub mini_cog_performed: String,
    pub mini_cog_score: Option<i32>,
    pub cognitive_screen_tool: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub cognitive_screen_score: Option<f64>,
    pub cognitive_impairment: String,
    pub capacity_concern: String,
    pub falls_in_last_12_months: Option<i32>,
    pub mobility_aid: String,
    pub living_situation: String,
    pub care_package: String,
    #[validate(length(max = TEXT_MAX))]
    pub frailty_notes: String,
    pub systolic_bp: Option<i32>,
    pub diastolic_bp: Option<i32>,
    pub heart_rate: Option<i32>,
    pub heart_rhythm: String,
    pub murmur_present: String,
    pub exercise_tolerance: String,
    pub ejection_fraction_percent: Option<i32>,
    #[validate(custom(function = "plausible_date"))]
    pub echo_date: Option<Date>,
    pub asthma_control: String,
    pub copd_control: String,
    pub inhaler_technique_checked: String,
    pub rescue_steroids: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub spirometry_fev1_percent: Option<f64>,
    pub stop_bang_score: Option<i32>,
    pub sleep_apnoea_diagnosis: String,
    pub cpap_use: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub oxygen_saturation_percent: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub cardiorespiratory_notes: String,
    pub anxiety_level: String,
    pub depression_screen: String,
    pub understands_procedure: String,
    pub expectations_realistic: String,
    pub shared_decision_making_discussed: String,
    pub has_carer: String,
    pub transport_home_arranged: String,
    pub support_after_discharge: String,
    pub health_literacy: String,
    pub psychological_support_offered: String,
    #[validate(length(max = TEXT_MAX))]
    pub social_notes: String,
    pub plan_anaemia: String,
    pub referral_anaemia: String,
    pub plan_glycaemic_control: String,
    pub referral_glycaemic_control: String,
    pub plan_smoking: String,
    pub referral_smoking: String,
    pub plan_alcohol: String,
    pub referral_alcohol: String,
    pub plan_nutrition: String,
    pub referral_nutrition: String,
    pub plan_physical_fitness: String,
    pub referral_physical_fitness: String,
    pub plan_medication: String,
    pub referral_medication: String,
    pub plan_cardiorespiratory: String,
    pub referral_cardiorespiratory: String,
    pub responsible_clinician: String,
    pub plan_agreed_with_patient: String,
    pub plan_shared_with_patient: String,
    #[validate(custom(function = "plausible_date"))]
    pub next_review_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub plan_notes: String,
    pub gate_decision: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO perioperative_optimizations (patient_id, clinician_id, status, \
            assessment_date, assessment_time, site_name, service_name, pathway_stage, \
            assessment_mode, referral_source, planned_procedure, surgical_specialty, \
            consultant_surgeon, planned_surgery_date, urgency, surgical_severity, \
            laterality, anticipated_blood_loss_ml, anticipated_length_of_stay_days, \
            interpreter_required, interpreter_language, condition_cardiac, \
            condition_respiratory, condition_renal, condition_hepatic, condition_stroke, \
            condition_cancer, condition_rheumatological, condition_thyroid, \
            condition_other, previous_surgery, previous_surgery_detail, \
            previous_anaesthetic_complication, previous_anaesthetic_complication_detail, \
            postoperative_nausea_history, difficult_airway_history, \
            malignant_hyperthermia_history, venous_thromboembolism_history, \
            family_history, pregnancy_status, takes_prescription_medicines, \
            takes_over_the_counter_medicines, takes_herbal_products, \
            takes_anticoagulant, takes_antiplatelet, takes_ace_inhibitor_or_arb, \
            takes_sglt2_inhibitor, takes_glp1_agonist, glp1_formulation, \
            glp1_held_per_guideline, glp1_extended_clear_fluids_confirmed, \
            glp1_gi_symptoms, glp1_gi_symptoms_details, \
            glp1_gastric_ultrasound_performed, glp1_gastric_ultrasound_findings, \
            takes_corticosteroid, takes_immunosuppressant, takes_hormone_therapy, \
            medication_hold_plan_agreed, medication_hold_plan_agreed_by, \
            medication_adherence, medication_notes, has_drug_allergy, \
            drug_allergy_detail, has_food_allergy, food_allergy_detail, \
            has_latex_allergy, has_adhesive_allergy, has_contrast_allergy, \
            allergy_severity, adrenaline_auto_injector, allergy_notes, \
            bloods_sample_date, haemoglobin_g_per_l, mean_cell_volume_fl, \
            ferritin_ug_per_l, transferrin_saturation_percent, vitamin_b12_ng_per_l, \
            folate_ug_per_l, c_reactive_protein_mg_per_l, creatinine_umol_per_l, \
            egfr_ml_per_min, anaemia_known_cause, anaemia_treatment_started, \
            anaemia_treatment_route, anaemia_treatment_start_date, previous_transfusion, \
            group_and_save_done, anaemia_notes, diabetes_type, diabetes_duration_years, \
            hba1c_mmol_per_mol, hba1c_sample_date, capillary_glucose_mmol_per_l, \
            diabetes_treatment, insulin_regimen, hypoglycaemia_awareness, \
            diabetes_team_review, diabetes_team_review_date, foot_check_done, \
            glycaemic_notes, smoking_status, cigarettes_per_day, pack_years, quit_date, \
            smoking_cessation_offered, smoking_cessation_accepted, nicotine_replacement, \
            vaping, smoking_notes, alcohol_units_per_week, audit_c_frequency, \
            audit_c_typical_quantity, audit_c_binge_frequency, \
            alcohol_dependence_features, alcohol_reduction_plan_agreed, \
            alcohol_services_referral, recreational_drug_use, recreational_drug_detail, \
            alcohol_notes, height_as_cm, weight_as_kg, body_mass_index, \
            usual_weight_as_kg, weight_loss_percent, weight_loss_is_intentional, \
            acutely_ill, no_nutritional_intake_over_5_days, appetite, \
            oral_nutritional_supplements, immunonutrition, dietitian_referral, \
            nutrition_notes, usual_activity_level, climbs_flight_of_stairs, \
            metabolic_equivalents, duke_activity_status_index, six_minute_walk_metres, \
            cpet_anaerobic_threshold, cpet_peak_vo2, grip_strength_kg, \
            prehabilitation_offered, prehabilitation_enrolled, \
            prehabilitation_sessions_per_week, prehabilitation_start_date, \
            protein_supplementation_recommended, fitness_notes, clinical_frailty_scale, \
            fried_weakness, fried_slowness, fried_low_physical_activity, \
            fried_exhaustion, fried_unintentional_weight_loss, \
            risk_analysis_index_score, mini_cog_performed, mini_cog_score, \
            cognitive_screen_tool, cognitive_screen_score, cognitive_impairment, \
            capacity_concern, falls_in_last_12_months, mobility_aid, living_situation, \
            care_package, frailty_notes, systolic_bp, diastolic_bp, heart_rate, \
            heart_rhythm, murmur_present, exercise_tolerance, ejection_fraction_percent, \
            echo_date, asthma_control, copd_control, inhaler_technique_checked, \
            rescue_steroids, spirometry_fev1_percent, stop_bang_score, \
            sleep_apnoea_diagnosis, cpap_use, oxygen_saturation_percent, \
            cardiorespiratory_notes, anxiety_level, depression_screen, \
            understands_procedure, expectations_realistic, \
            shared_decision_making_discussed, has_carer, transport_home_arranged, \
            support_after_discharge, health_literacy, psychological_support_offered, \
            social_notes, plan_anaemia, referral_anaemia, plan_glycaemic_control, \
            referral_glycaemic_control, plan_smoking, referral_smoking, plan_alcohol, \
            referral_alcohol, plan_nutrition, referral_nutrition, plan_physical_fitness, \
            referral_physical_fitness, plan_medication, referral_medication, \
            plan_cardiorespiratory, referral_cardiorespiratory, responsible_clinician, \
            plan_agreed_with_patient, plan_shared_with_patient, next_review_date, \
            plan_notes, gate_decision, additional_notes) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, \
            $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, \
            $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, \
            $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, $79, $80, $81, $82, \
            $83, $84, $85, $86, $87, $88, $89, $90, $91, $92, $93, $94, $95, $96, $97, \
            $98, $99, $100, $101, $102, $103, $104, $105, $106, $107, $108, $109, $110, \
            $111, $112, $113, $114, $115, $116, $117, $118, $119, $120, $121, $122, \
            $123, $124, $125, $126, $127, $128, $129, $130, $131, $132, $133, $134, \
            $135, $136, $137, $138, $139, $140, $141, $142, $143, $144, $145, $146, \
            $147, $148, $149, $150, $151, $152, $153, $154, $155, $156, $157, $158, \
            $159, $160, $161, $162, $163, $164, $165, $166, $167, $168, $169, $170, \
            $171, $172, $173, $174, $175, $176, $177, $178, $179, $180, $181, $182, \
            $183, $184, $185, $186, $187, $188, $189, $190, $191, $192, $193, $194, \
            $195, $196, $197, $198, $199, $200, $201, $202, $203, $204, $205, $206, \
            $207, $208, $209, $210, $211, $212, $213, $214, $215, $216, $217) RETURNING \
            *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.service_name)
        .bind(&self.pathway_stage)
        .bind(&self.assessment_mode)
        .bind(&self.referral_source)
        .bind(&self.planned_procedure)
        .bind(&self.surgical_specialty)
        .bind(&self.consultant_surgeon)
        .bind(self.planned_surgery_date)
        .bind(&self.urgency)
        .bind(&self.surgical_severity)
        .bind(&self.laterality)
        .bind(self.anticipated_blood_loss_ml)
        .bind(self.anticipated_length_of_stay_days)
        .bind(&self.interpreter_required)
        .bind(&self.interpreter_language)
        .bind(&self.condition_cardiac)
        .bind(&self.condition_respiratory)
        .bind(&self.condition_renal)
        .bind(&self.condition_hepatic)
        .bind(&self.condition_stroke)
        .bind(&self.condition_cancer)
        .bind(&self.condition_rheumatological)
        .bind(&self.condition_thyroid)
        .bind(&self.condition_other)
        .bind(&self.previous_surgery)
        .bind(&self.previous_surgery_detail)
        .bind(&self.previous_anaesthetic_complication)
        .bind(&self.previous_anaesthetic_complication_detail)
        .bind(&self.postoperative_nausea_history)
        .bind(&self.difficult_airway_history)
        .bind(&self.malignant_hyperthermia_history)
        .bind(&self.venous_thromboembolism_history)
        .bind(&self.family_history)
        .bind(&self.pregnancy_status)
        .bind(&self.takes_prescription_medicines)
        .bind(&self.takes_over_the_counter_medicines)
        .bind(&self.takes_herbal_products)
        .bind(&self.takes_anticoagulant)
        .bind(&self.takes_antiplatelet)
        .bind(&self.takes_ace_inhibitor_or_arb)
        .bind(&self.takes_sglt2_inhibitor)
        .bind(&self.takes_glp1_agonist)
        .bind(&self.glp1_formulation)
        .bind(&self.glp1_held_per_guideline)
        .bind(&self.glp1_extended_clear_fluids_confirmed)
        .bind(&self.glp1_gi_symptoms)
        .bind(&self.glp1_gi_symptoms_details)
        .bind(&self.glp1_gastric_ultrasound_performed)
        .bind(&self.glp1_gastric_ultrasound_findings)
        .bind(&self.takes_corticosteroid)
        .bind(&self.takes_immunosuppressant)
        .bind(&self.takes_hormone_therapy)
        .bind(&self.medication_hold_plan_agreed)
        .bind(&self.medication_hold_plan_agreed_by)
        .bind(&self.medication_adherence)
        .bind(&self.medication_notes)
        .bind(&self.has_drug_allergy)
        .bind(&self.drug_allergy_detail)
        .bind(&self.has_food_allergy)
        .bind(&self.food_allergy_detail)
        .bind(&self.has_latex_allergy)
        .bind(&self.has_adhesive_allergy)
        .bind(&self.has_contrast_allergy)
        .bind(&self.allergy_severity)
        .bind(&self.adrenaline_auto_injector)
        .bind(&self.allergy_notes)
        .bind(self.bloods_sample_date)
        .bind(self.haemoglobin_g_per_l)
        .bind(self.mean_cell_volume_fl)
        .bind(self.ferritin_ug_per_l)
        .bind(self.transferrin_saturation_percent)
        .bind(self.vitamin_b12_ng_per_l)
        .bind(self.folate_ug_per_l)
        .bind(self.c_reactive_protein_mg_per_l)
        .bind(self.creatinine_umol_per_l)
        .bind(self.egfr_ml_per_min)
        .bind(&self.anaemia_known_cause)
        .bind(&self.anaemia_treatment_started)
        .bind(&self.anaemia_treatment_route)
        .bind(self.anaemia_treatment_start_date)
        .bind(&self.previous_transfusion)
        .bind(&self.group_and_save_done)
        .bind(&self.anaemia_notes)
        .bind(&self.diabetes_type)
        .bind(self.diabetes_duration_years)
        .bind(self.hba1c_mmol_per_mol)
        .bind(self.hba1c_sample_date)
        .bind(self.capillary_glucose_mmol_per_l)
        .bind(&self.diabetes_treatment)
        .bind(&self.insulin_regimen)
        .bind(&self.hypoglycaemia_awareness)
        .bind(&self.diabetes_team_review)
        .bind(self.diabetes_team_review_date)
        .bind(&self.foot_check_done)
        .bind(&self.glycaemic_notes)
        .bind(&self.smoking_status)
        .bind(self.cigarettes_per_day)
        .bind(self.pack_years)
        .bind(self.quit_date)
        .bind(&self.smoking_cessation_offered)
        .bind(&self.smoking_cessation_accepted)
        .bind(&self.nicotine_replacement)
        .bind(&self.vaping)
        .bind(&self.smoking_notes)
        .bind(self.alcohol_units_per_week)
        .bind(self.audit_c_frequency)
        .bind(self.audit_c_typical_quantity)
        .bind(self.audit_c_binge_frequency)
        .bind(&self.alcohol_dependence_features)
        .bind(&self.alcohol_reduction_plan_agreed)
        .bind(&self.alcohol_services_referral)
        .bind(&self.recreational_drug_use)
        .bind(&self.recreational_drug_detail)
        .bind(&self.alcohol_notes)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(self.usual_weight_as_kg)
        .bind(self.weight_loss_percent)
        .bind(&self.weight_loss_is_intentional)
        .bind(&self.acutely_ill)
        .bind(&self.no_nutritional_intake_over_5_days)
        .bind(&self.appetite)
        .bind(&self.oral_nutritional_supplements)
        .bind(&self.immunonutrition)
        .bind(&self.dietitian_referral)
        .bind(&self.nutrition_notes)
        .bind(&self.usual_activity_level)
        .bind(&self.climbs_flight_of_stairs)
        .bind(self.metabolic_equivalents)
        .bind(self.duke_activity_status_index)
        .bind(self.six_minute_walk_metres)
        .bind(self.cpet_anaerobic_threshold)
        .bind(self.cpet_peak_vo2)
        .bind(self.grip_strength_kg)
        .bind(&self.prehabilitation_offered)
        .bind(&self.prehabilitation_enrolled)
        .bind(self.prehabilitation_sessions_per_week)
        .bind(self.prehabilitation_start_date)
        .bind(&self.protein_supplementation_recommended)
        .bind(&self.fitness_notes)
        .bind(self.clinical_frailty_scale)
        .bind(&self.fried_weakness)
        .bind(&self.fried_slowness)
        .bind(&self.fried_low_physical_activity)
        .bind(&self.fried_exhaustion)
        .bind(&self.fried_unintentional_weight_loss)
        .bind(self.risk_analysis_index_score)
        .bind(&self.mini_cog_performed)
        .bind(self.mini_cog_score)
        .bind(&self.cognitive_screen_tool)
        .bind(self.cognitive_screen_score)
        .bind(&self.cognitive_impairment)
        .bind(&self.capacity_concern)
        .bind(self.falls_in_last_12_months)
        .bind(&self.mobility_aid)
        .bind(&self.living_situation)
        .bind(&self.care_package)
        .bind(&self.frailty_notes)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.heart_rate)
        .bind(&self.heart_rhythm)
        .bind(&self.murmur_present)
        .bind(&self.exercise_tolerance)
        .bind(self.ejection_fraction_percent)
        .bind(self.echo_date)
        .bind(&self.asthma_control)
        .bind(&self.copd_control)
        .bind(&self.inhaler_technique_checked)
        .bind(&self.rescue_steroids)
        .bind(self.spirometry_fev1_percent)
        .bind(self.stop_bang_score)
        .bind(&self.sleep_apnoea_diagnosis)
        .bind(&self.cpap_use)
        .bind(self.oxygen_saturation_percent)
        .bind(&self.cardiorespiratory_notes)
        .bind(&self.anxiety_level)
        .bind(&self.depression_screen)
        .bind(&self.understands_procedure)
        .bind(&self.expectations_realistic)
        .bind(&self.shared_decision_making_discussed)
        .bind(&self.has_carer)
        .bind(&self.transport_home_arranged)
        .bind(&self.support_after_discharge)
        .bind(&self.health_literacy)
        .bind(&self.psychological_support_offered)
        .bind(&self.social_notes)
        .bind(&self.plan_anaemia)
        .bind(&self.referral_anaemia)
        .bind(&self.plan_glycaemic_control)
        .bind(&self.referral_glycaemic_control)
        .bind(&self.plan_smoking)
        .bind(&self.referral_smoking)
        .bind(&self.plan_alcohol)
        .bind(&self.referral_alcohol)
        .bind(&self.plan_nutrition)
        .bind(&self.referral_nutrition)
        .bind(&self.plan_physical_fitness)
        .bind(&self.referral_physical_fitness)
        .bind(&self.plan_medication)
        .bind(&self.referral_medication)
        .bind(&self.plan_cardiorespiratory)
        .bind(&self.referral_cardiorespiratory)
        .bind(&self.responsible_clinician)
        .bind(&self.plan_agreed_with_patient)
        .bind(&self.plan_shared_with_patient)
        .bind(self.next_review_date)
        .bind(&self.plan_notes)
        .bind(&self.gate_decision)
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
            "UPDATE perioperative_optimizations SET patient_id = $2, clinician_id = $3, \
            status = $4, assessment_date = $5, assessment_time = $6, site_name = $7, \
            service_name = $8, pathway_stage = $9, assessment_mode = $10, \
            referral_source = $11, planned_procedure = $12, surgical_specialty = $13, \
            consultant_surgeon = $14, planned_surgery_date = $15, urgency = $16, \
            surgical_severity = $17, laterality = $18, anticipated_blood_loss_ml = $19, \
            anticipated_length_of_stay_days = $20, interpreter_required = $21, \
            interpreter_language = $22, condition_cardiac = $23, condition_respiratory = \
            $24, condition_renal = $25, condition_hepatic = $26, condition_stroke = $27, \
            condition_cancer = $28, condition_rheumatological = $29, condition_thyroid = \
            $30, condition_other = $31, previous_surgery = $32, previous_surgery_detail \
            = $33, previous_anaesthetic_complication = $34, \
            previous_anaesthetic_complication_detail = $35, postoperative_nausea_history \
            = $36, difficult_airway_history = $37, malignant_hyperthermia_history = $38, \
            venous_thromboembolism_history = $39, family_history = $40, pregnancy_status \
            = $41, takes_prescription_medicines = $42, takes_over_the_counter_medicines \
            = $43, takes_herbal_products = $44, takes_anticoagulant = $45, \
            takes_antiplatelet = $46, takes_ace_inhibitor_or_arb = $47, \
            takes_sglt2_inhibitor = $48, takes_glp1_agonist = $49, glp1_formulation = \
            $50, glp1_held_per_guideline = $51, glp1_extended_clear_fluids_confirmed = \
            $52, glp1_gi_symptoms = $53, glp1_gi_symptoms_details = $54, \
            glp1_gastric_ultrasound_performed = $55, glp1_gastric_ultrasound_findings = \
            $56, takes_corticosteroid = $57, takes_immunosuppressant = $58, \
            takes_hormone_therapy = $59, medication_hold_plan_agreed = $60, \
            medication_hold_plan_agreed_by = $61, medication_adherence = $62, \
            medication_notes = $63, has_drug_allergy = $64, drug_allergy_detail = $65, \
            has_food_allergy = $66, food_allergy_detail = $67, has_latex_allergy = $68, \
            has_adhesive_allergy = $69, has_contrast_allergy = $70, allergy_severity = \
            $71, adrenaline_auto_injector = $72, allergy_notes = $73, bloods_sample_date \
            = $74, haemoglobin_g_per_l = $75, mean_cell_volume_fl = $76, \
            ferritin_ug_per_l = $77, transferrin_saturation_percent = $78, \
            vitamin_b12_ng_per_l = $79, folate_ug_per_l = $80, \
            c_reactive_protein_mg_per_l = $81, creatinine_umol_per_l = $82, \
            egfr_ml_per_min = $83, anaemia_known_cause = $84, anaemia_treatment_started \
            = $85, anaemia_treatment_route = $86, anaemia_treatment_start_date = $87, \
            previous_transfusion = $88, group_and_save_done = $89, anaemia_notes = $90, \
            diabetes_type = $91, diabetes_duration_years = $92, hba1c_mmol_per_mol = \
            $93, hba1c_sample_date = $94, capillary_glucose_mmol_per_l = $95, \
            diabetes_treatment = $96, insulin_regimen = $97, hypoglycaemia_awareness = \
            $98, diabetes_team_review = $99, diabetes_team_review_date = $100, \
            foot_check_done = $101, glycaemic_notes = $102, smoking_status = $103, \
            cigarettes_per_day = $104, pack_years = $105, quit_date = $106, \
            smoking_cessation_offered = $107, smoking_cessation_accepted = $108, \
            nicotine_replacement = $109, vaping = $110, smoking_notes = $111, \
            alcohol_units_per_week = $112, audit_c_frequency = $113, \
            audit_c_typical_quantity = $114, audit_c_binge_frequency = $115, \
            alcohol_dependence_features = $116, alcohol_reduction_plan_agreed = $117, \
            alcohol_services_referral = $118, recreational_drug_use = $119, \
            recreational_drug_detail = $120, alcohol_notes = $121, height_as_cm = $122, \
            weight_as_kg = $123, body_mass_index = $124, usual_weight_as_kg = $125, \
            weight_loss_percent = $126, weight_loss_is_intentional = $127, acutely_ill = \
            $128, no_nutritional_intake_over_5_days = $129, appetite = $130, \
            oral_nutritional_supplements = $131, immunonutrition = $132, \
            dietitian_referral = $133, nutrition_notes = $134, usual_activity_level = \
            $135, climbs_flight_of_stairs = $136, metabolic_equivalents = $137, \
            duke_activity_status_index = $138, six_minute_walk_metres = $139, \
            cpet_anaerobic_threshold = $140, cpet_peak_vo2 = $141, grip_strength_kg = \
            $142, prehabilitation_offered = $143, prehabilitation_enrolled = $144, \
            prehabilitation_sessions_per_week = $145, prehabilitation_start_date = $146, \
            protein_supplementation_recommended = $147, fitness_notes = $148, \
            clinical_frailty_scale = $149, fried_weakness = $150, fried_slowness = $151, \
            fried_low_physical_activity = $152, fried_exhaustion = $153, \
            fried_unintentional_weight_loss = $154, risk_analysis_index_score = $155, \
            mini_cog_performed = $156, mini_cog_score = $157, cognitive_screen_tool = \
            $158, cognitive_screen_score = $159, cognitive_impairment = $160, \
            capacity_concern = $161, falls_in_last_12_months = $162, mobility_aid = \
            $163, living_situation = $164, care_package = $165, frailty_notes = $166, \
            systolic_bp = $167, diastolic_bp = $168, heart_rate = $169, heart_rhythm = \
            $170, murmur_present = $171, exercise_tolerance = $172, \
            ejection_fraction_percent = $173, echo_date = $174, asthma_control = $175, \
            copd_control = $176, inhaler_technique_checked = $177, rescue_steroids = \
            $178, spirometry_fev1_percent = $179, stop_bang_score = $180, \
            sleep_apnoea_diagnosis = $181, cpap_use = $182, oxygen_saturation_percent = \
            $183, cardiorespiratory_notes = $184, anxiety_level = $185, \
            depression_screen = $186, understands_procedure = $187, \
            expectations_realistic = $188, shared_decision_making_discussed = $189, \
            has_carer = $190, transport_home_arranged = $191, support_after_discharge = \
            $192, health_literacy = $193, psychological_support_offered = $194, \
            social_notes = $195, plan_anaemia = $196, referral_anaemia = $197, \
            plan_glycaemic_control = $198, referral_glycaemic_control = $199, \
            plan_smoking = $200, referral_smoking = $201, plan_alcohol = $202, \
            referral_alcohol = $203, plan_nutrition = $204, referral_nutrition = $205, \
            plan_physical_fitness = $206, referral_physical_fitness = $207, \
            plan_medication = $208, referral_medication = $209, plan_cardiorespiratory = \
            $210, referral_cardiorespiratory = $211, responsible_clinician = $212, \
            plan_agreed_with_patient = $213, plan_shared_with_patient = $214, \
            next_review_date = $215, plan_notes = $216, gate_decision = $217, \
            additional_notes = $218, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($219::timestamptz IS NULL OR updated_at = $219) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.service_name)
        .bind(&self.pathway_stage)
        .bind(&self.assessment_mode)
        .bind(&self.referral_source)
        .bind(&self.planned_procedure)
        .bind(&self.surgical_specialty)
        .bind(&self.consultant_surgeon)
        .bind(self.planned_surgery_date)
        .bind(&self.urgency)
        .bind(&self.surgical_severity)
        .bind(&self.laterality)
        .bind(self.anticipated_blood_loss_ml)
        .bind(self.anticipated_length_of_stay_days)
        .bind(&self.interpreter_required)
        .bind(&self.interpreter_language)
        .bind(&self.condition_cardiac)
        .bind(&self.condition_respiratory)
        .bind(&self.condition_renal)
        .bind(&self.condition_hepatic)
        .bind(&self.condition_stroke)
        .bind(&self.condition_cancer)
        .bind(&self.condition_rheumatological)
        .bind(&self.condition_thyroid)
        .bind(&self.condition_other)
        .bind(&self.previous_surgery)
        .bind(&self.previous_surgery_detail)
        .bind(&self.previous_anaesthetic_complication)
        .bind(&self.previous_anaesthetic_complication_detail)
        .bind(&self.postoperative_nausea_history)
        .bind(&self.difficult_airway_history)
        .bind(&self.malignant_hyperthermia_history)
        .bind(&self.venous_thromboembolism_history)
        .bind(&self.family_history)
        .bind(&self.pregnancy_status)
        .bind(&self.takes_prescription_medicines)
        .bind(&self.takes_over_the_counter_medicines)
        .bind(&self.takes_herbal_products)
        .bind(&self.takes_anticoagulant)
        .bind(&self.takes_antiplatelet)
        .bind(&self.takes_ace_inhibitor_or_arb)
        .bind(&self.takes_sglt2_inhibitor)
        .bind(&self.takes_glp1_agonist)
        .bind(&self.glp1_formulation)
        .bind(&self.glp1_held_per_guideline)
        .bind(&self.glp1_extended_clear_fluids_confirmed)
        .bind(&self.glp1_gi_symptoms)
        .bind(&self.glp1_gi_symptoms_details)
        .bind(&self.glp1_gastric_ultrasound_performed)
        .bind(&self.glp1_gastric_ultrasound_findings)
        .bind(&self.takes_corticosteroid)
        .bind(&self.takes_immunosuppressant)
        .bind(&self.takes_hormone_therapy)
        .bind(&self.medication_hold_plan_agreed)
        .bind(&self.medication_hold_plan_agreed_by)
        .bind(&self.medication_adherence)
        .bind(&self.medication_notes)
        .bind(&self.has_drug_allergy)
        .bind(&self.drug_allergy_detail)
        .bind(&self.has_food_allergy)
        .bind(&self.food_allergy_detail)
        .bind(&self.has_latex_allergy)
        .bind(&self.has_adhesive_allergy)
        .bind(&self.has_contrast_allergy)
        .bind(&self.allergy_severity)
        .bind(&self.adrenaline_auto_injector)
        .bind(&self.allergy_notes)
        .bind(self.bloods_sample_date)
        .bind(self.haemoglobin_g_per_l)
        .bind(self.mean_cell_volume_fl)
        .bind(self.ferritin_ug_per_l)
        .bind(self.transferrin_saturation_percent)
        .bind(self.vitamin_b12_ng_per_l)
        .bind(self.folate_ug_per_l)
        .bind(self.c_reactive_protein_mg_per_l)
        .bind(self.creatinine_umol_per_l)
        .bind(self.egfr_ml_per_min)
        .bind(&self.anaemia_known_cause)
        .bind(&self.anaemia_treatment_started)
        .bind(&self.anaemia_treatment_route)
        .bind(self.anaemia_treatment_start_date)
        .bind(&self.previous_transfusion)
        .bind(&self.group_and_save_done)
        .bind(&self.anaemia_notes)
        .bind(&self.diabetes_type)
        .bind(self.diabetes_duration_years)
        .bind(self.hba1c_mmol_per_mol)
        .bind(self.hba1c_sample_date)
        .bind(self.capillary_glucose_mmol_per_l)
        .bind(&self.diabetes_treatment)
        .bind(&self.insulin_regimen)
        .bind(&self.hypoglycaemia_awareness)
        .bind(&self.diabetes_team_review)
        .bind(self.diabetes_team_review_date)
        .bind(&self.foot_check_done)
        .bind(&self.glycaemic_notes)
        .bind(&self.smoking_status)
        .bind(self.cigarettes_per_day)
        .bind(self.pack_years)
        .bind(self.quit_date)
        .bind(&self.smoking_cessation_offered)
        .bind(&self.smoking_cessation_accepted)
        .bind(&self.nicotine_replacement)
        .bind(&self.vaping)
        .bind(&self.smoking_notes)
        .bind(self.alcohol_units_per_week)
        .bind(self.audit_c_frequency)
        .bind(self.audit_c_typical_quantity)
        .bind(self.audit_c_binge_frequency)
        .bind(&self.alcohol_dependence_features)
        .bind(&self.alcohol_reduction_plan_agreed)
        .bind(&self.alcohol_services_referral)
        .bind(&self.recreational_drug_use)
        .bind(&self.recreational_drug_detail)
        .bind(&self.alcohol_notes)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(self.usual_weight_as_kg)
        .bind(self.weight_loss_percent)
        .bind(&self.weight_loss_is_intentional)
        .bind(&self.acutely_ill)
        .bind(&self.no_nutritional_intake_over_5_days)
        .bind(&self.appetite)
        .bind(&self.oral_nutritional_supplements)
        .bind(&self.immunonutrition)
        .bind(&self.dietitian_referral)
        .bind(&self.nutrition_notes)
        .bind(&self.usual_activity_level)
        .bind(&self.climbs_flight_of_stairs)
        .bind(self.metabolic_equivalents)
        .bind(self.duke_activity_status_index)
        .bind(self.six_minute_walk_metres)
        .bind(self.cpet_anaerobic_threshold)
        .bind(self.cpet_peak_vo2)
        .bind(self.grip_strength_kg)
        .bind(&self.prehabilitation_offered)
        .bind(&self.prehabilitation_enrolled)
        .bind(self.prehabilitation_sessions_per_week)
        .bind(self.prehabilitation_start_date)
        .bind(&self.protein_supplementation_recommended)
        .bind(&self.fitness_notes)
        .bind(self.clinical_frailty_scale)
        .bind(&self.fried_weakness)
        .bind(&self.fried_slowness)
        .bind(&self.fried_low_physical_activity)
        .bind(&self.fried_exhaustion)
        .bind(&self.fried_unintentional_weight_loss)
        .bind(self.risk_analysis_index_score)
        .bind(&self.mini_cog_performed)
        .bind(self.mini_cog_score)
        .bind(&self.cognitive_screen_tool)
        .bind(self.cognitive_screen_score)
        .bind(&self.cognitive_impairment)
        .bind(&self.capacity_concern)
        .bind(self.falls_in_last_12_months)
        .bind(&self.mobility_aid)
        .bind(&self.living_situation)
        .bind(&self.care_package)
        .bind(&self.frailty_notes)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.heart_rate)
        .bind(&self.heart_rhythm)
        .bind(&self.murmur_present)
        .bind(&self.exercise_tolerance)
        .bind(self.ejection_fraction_percent)
        .bind(self.echo_date)
        .bind(&self.asthma_control)
        .bind(&self.copd_control)
        .bind(&self.inhaler_technique_checked)
        .bind(&self.rescue_steroids)
        .bind(self.spirometry_fev1_percent)
        .bind(self.stop_bang_score)
        .bind(&self.sleep_apnoea_diagnosis)
        .bind(&self.cpap_use)
        .bind(self.oxygen_saturation_percent)
        .bind(&self.cardiorespiratory_notes)
        .bind(&self.anxiety_level)
        .bind(&self.depression_screen)
        .bind(&self.understands_procedure)
        .bind(&self.expectations_realistic)
        .bind(&self.shared_decision_making_discussed)
        .bind(&self.has_carer)
        .bind(&self.transport_home_arranged)
        .bind(&self.support_after_discharge)
        .bind(&self.health_literacy)
        .bind(&self.psychological_support_offered)
        .bind(&self.social_notes)
        .bind(&self.plan_anaemia)
        .bind(&self.referral_anaemia)
        .bind(&self.plan_glycaemic_control)
        .bind(&self.referral_glycaemic_control)
        .bind(&self.plan_smoking)
        .bind(&self.referral_smoking)
        .bind(&self.plan_alcohol)
        .bind(&self.referral_alcohol)
        .bind(&self.plan_nutrition)
        .bind(&self.referral_nutrition)
        .bind(&self.plan_physical_fitness)
        .bind(&self.referral_physical_fitness)
        .bind(&self.plan_medication)
        .bind(&self.referral_medication)
        .bind(&self.plan_cardiorespiratory)
        .bind(&self.referral_cardiorespiratory)
        .bind(&self.responsible_clinician)
        .bind(&self.plan_agreed_with_patient)
        .bind(&self.plan_shared_with_patient)
        .bind(self.next_review_date)
        .bind(&self.plan_notes)
        .bind(&self.gate_decision)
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
    pub service_name: PatchValue<String>,
    #[serde(default)]
    pub pathway_stage: PatchValue<String>,
    #[serde(default)]
    pub assessment_mode: PatchValue<String>,
    #[serde(default)]
    pub referral_source: PatchValue<String>,
    #[serde(default)]
    pub planned_procedure: PatchValue<String>,
    #[serde(default)]
    pub surgical_specialty: PatchValue<String>,
    #[serde(default)]
    pub consultant_surgeon: PatchValue<String>,
    #[serde(default)]
    pub planned_surgery_date: PatchNullable<Date>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub surgical_severity: PatchValue<String>,
    #[serde(default)]
    pub laterality: PatchValue<String>,
    #[serde(default)]
    pub anticipated_blood_loss_ml: PatchNullable<i32>,
    #[serde(default)]
    pub anticipated_length_of_stay_days: PatchNullable<i32>,
    #[serde(default)]
    pub interpreter_required: PatchValue<String>,
    #[serde(default)]
    pub interpreter_language: PatchValue<String>,
    #[serde(default)]
    pub condition_cardiac: PatchValue<String>,
    #[serde(default)]
    pub condition_respiratory: PatchValue<String>,
    #[serde(default)]
    pub condition_renal: PatchValue<String>,
    #[serde(default)]
    pub condition_hepatic: PatchValue<String>,
    #[serde(default)]
    pub condition_stroke: PatchValue<String>,
    #[serde(default)]
    pub condition_cancer: PatchValue<String>,
    #[serde(default)]
    pub condition_rheumatological: PatchValue<String>,
    #[serde(default)]
    pub condition_thyroid: PatchValue<String>,
    #[serde(default)]
    pub condition_other: PatchValue<String>,
    #[serde(default)]
    pub previous_surgery: PatchValue<String>,
    #[serde(default)]
    pub previous_surgery_detail: PatchValue<String>,
    #[serde(default)]
    pub previous_anaesthetic_complication: PatchValue<String>,
    #[serde(default)]
    pub previous_anaesthetic_complication_detail: PatchValue<String>,
    #[serde(default)]
    pub postoperative_nausea_history: PatchValue<String>,
    #[serde(default)]
    pub difficult_airway_history: PatchValue<String>,
    #[serde(default)]
    pub malignant_hyperthermia_history: PatchValue<String>,
    #[serde(default)]
    pub venous_thromboembolism_history: PatchValue<String>,
    #[serde(default)]
    pub family_history: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
    #[serde(default)]
    pub takes_prescription_medicines: PatchValue<String>,
    #[serde(default)]
    pub takes_over_the_counter_medicines: PatchValue<String>,
    #[serde(default)]
    pub takes_herbal_products: PatchValue<String>,
    #[serde(default)]
    pub takes_anticoagulant: PatchValue<String>,
    #[serde(default)]
    pub takes_antiplatelet: PatchValue<String>,
    #[serde(default)]
    pub takes_ace_inhibitor_or_arb: PatchValue<String>,
    #[serde(default)]
    pub takes_sglt2_inhibitor: PatchValue<String>,
    #[serde(default)]
    pub takes_glp1_agonist: PatchValue<String>,
    #[serde(default)]
    pub glp1_formulation: PatchValue<String>,
    #[serde(default)]
    pub glp1_held_per_guideline: PatchValue<String>,
    #[serde(default)]
    pub glp1_extended_clear_fluids_confirmed: PatchValue<String>,
    #[serde(default)]
    pub glp1_gi_symptoms: PatchValue<String>,
    #[serde(default)]
    pub glp1_gi_symptoms_details: PatchValue<String>,
    #[serde(default)]
    pub glp1_gastric_ultrasound_performed: PatchValue<String>,
    #[serde(default)]
    pub glp1_gastric_ultrasound_findings: PatchValue<String>,
    #[serde(default)]
    pub takes_corticosteroid: PatchValue<String>,
    #[serde(default)]
    pub takes_immunosuppressant: PatchValue<String>,
    #[serde(default)]
    pub takes_hormone_therapy: PatchValue<String>,
    #[serde(default)]
    pub medication_hold_plan_agreed: PatchValue<String>,
    #[serde(default)]
    pub medication_hold_plan_agreed_by: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub medication_notes: PatchValue<String>,
    #[serde(default)]
    pub has_drug_allergy: PatchValue<String>,
    #[serde(default)]
    pub drug_allergy_detail: PatchValue<String>,
    #[serde(default)]
    pub has_food_allergy: PatchValue<String>,
    #[serde(default)]
    pub food_allergy_detail: PatchValue<String>,
    #[serde(default)]
    pub has_latex_allergy: PatchValue<String>,
    #[serde(default)]
    pub has_adhesive_allergy: PatchValue<String>,
    #[serde(default)]
    pub has_contrast_allergy: PatchValue<String>,
    #[serde(default)]
    pub allergy_severity: PatchValue<String>,
    #[serde(default)]
    pub adrenaline_auto_injector: PatchValue<String>,
    #[serde(default)]
    pub allergy_notes: PatchValue<String>,
    #[serde(default)]
    pub bloods_sample_date: PatchNullable<Date>,
    #[serde(default)]
    pub haemoglobin_g_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub mean_cell_volume_fl: PatchNullable<f64>,
    #[serde(default)]
    pub ferritin_ug_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub transferrin_saturation_percent: PatchNullable<f64>,
    #[serde(default)]
    pub vitamin_b12_ng_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub folate_ug_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub c_reactive_protein_mg_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine_umol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub egfr_ml_per_min: PatchNullable<f64>,
    #[serde(default)]
    pub anaemia_known_cause: PatchValue<String>,
    #[serde(default)]
    pub anaemia_treatment_started: PatchValue<String>,
    #[serde(default)]
    pub anaemia_treatment_route: PatchValue<String>,
    #[serde(default)]
    pub anaemia_treatment_start_date: PatchNullable<Date>,
    #[serde(default)]
    pub previous_transfusion: PatchValue<String>,
    #[serde(default)]
    pub group_and_save_done: PatchValue<String>,
    #[serde(default)]
    pub anaemia_notes: PatchValue<String>,
    #[serde(default)]
    pub diabetes_type: PatchValue<String>,
    #[serde(default)]
    pub diabetes_duration_years: PatchNullable<f64>,
    #[serde(default)]
    pub hba1c_mmol_per_mol: PatchNullable<f64>,
    #[serde(default)]
    pub hba1c_sample_date: PatchNullable<Date>,
    #[serde(default)]
    pub capillary_glucose_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub diabetes_treatment: PatchValue<String>,
    #[serde(default)]
    pub insulin_regimen: PatchValue<String>,
    #[serde(default)]
    pub hypoglycaemia_awareness: PatchValue<String>,
    #[serde(default)]
    pub diabetes_team_review: PatchValue<String>,
    #[serde(default)]
    pub diabetes_team_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub foot_check_done: PatchValue<String>,
    #[serde(default)]
    pub glycaemic_notes: PatchValue<String>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub cigarettes_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub pack_years: PatchNullable<f64>,
    #[serde(default)]
    pub quit_date: PatchNullable<Date>,
    #[serde(default)]
    pub smoking_cessation_offered: PatchValue<String>,
    #[serde(default)]
    pub smoking_cessation_accepted: PatchValue<String>,
    #[serde(default)]
    pub nicotine_replacement: PatchValue<String>,
    #[serde(default)]
    pub vaping: PatchValue<String>,
    #[serde(default)]
    pub smoking_notes: PatchValue<String>,
    #[serde(default)]
    pub alcohol_units_per_week: PatchNullable<f64>,
    #[serde(default)]
    pub audit_c_frequency: PatchNullable<i32>,
    #[serde(default)]
    pub audit_c_typical_quantity: PatchNullable<i32>,
    #[serde(default)]
    pub audit_c_binge_frequency: PatchNullable<i32>,
    #[serde(default)]
    pub alcohol_dependence_features: PatchValue<String>,
    #[serde(default)]
    pub alcohol_reduction_plan_agreed: PatchValue<String>,
    #[serde(default)]
    pub alcohol_services_referral: PatchValue<String>,
    #[serde(default)]
    pub recreational_drug_use: PatchValue<String>,
    #[serde(default)]
    pub recreational_drug_detail: PatchValue<String>,
    #[serde(default)]
    pub alcohol_notes: PatchValue<String>,
    #[serde(default)]
    pub height_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub weight_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub body_mass_index: PatchNullable<f64>,
    #[serde(default)]
    pub usual_weight_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub weight_loss_percent: PatchNullable<f64>,
    #[serde(default)]
    pub weight_loss_is_intentional: PatchValue<String>,
    #[serde(default)]
    pub acutely_ill: PatchValue<String>,
    #[serde(default)]
    pub no_nutritional_intake_over_5_days: PatchValue<String>,
    #[serde(default)]
    pub appetite: PatchValue<String>,
    #[serde(default)]
    pub oral_nutritional_supplements: PatchValue<String>,
    #[serde(default)]
    pub immunonutrition: PatchValue<String>,
    #[serde(default)]
    pub dietitian_referral: PatchValue<String>,
    #[serde(default)]
    pub nutrition_notes: PatchValue<String>,
    #[serde(default)]
    pub usual_activity_level: PatchValue<String>,
    #[serde(default)]
    pub climbs_flight_of_stairs: PatchValue<String>,
    #[serde(default)]
    pub metabolic_equivalents: PatchNullable<f64>,
    #[serde(default)]
    pub duke_activity_status_index: PatchNullable<f64>,
    #[serde(default)]
    pub six_minute_walk_metres: PatchNullable<i32>,
    #[serde(default)]
    pub cpet_anaerobic_threshold: PatchNullable<f64>,
    #[serde(default)]
    pub cpet_peak_vo2: PatchNullable<f64>,
    #[serde(default)]
    pub grip_strength_kg: PatchNullable<f64>,
    #[serde(default)]
    pub prehabilitation_offered: PatchValue<String>,
    #[serde(default)]
    pub prehabilitation_enrolled: PatchValue<String>,
    #[serde(default)]
    pub prehabilitation_sessions_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub prehabilitation_start_date: PatchNullable<Date>,
    #[serde(default)]
    pub protein_supplementation_recommended: PatchValue<String>,
    #[serde(default)]
    pub fitness_notes: PatchValue<String>,
    #[serde(default)]
    pub clinical_frailty_scale: PatchNullable<i32>,
    #[serde(default)]
    pub fried_weakness: PatchValue<String>,
    #[serde(default)]
    pub fried_slowness: PatchValue<String>,
    #[serde(default)]
    pub fried_low_physical_activity: PatchValue<String>,
    #[serde(default)]
    pub fried_exhaustion: PatchValue<String>,
    #[serde(default)]
    pub fried_unintentional_weight_loss: PatchValue<String>,
    #[serde(default)]
    pub risk_analysis_index_score: PatchNullable<i32>,
    #[serde(default)]
    pub mini_cog_performed: PatchValue<String>,
    #[serde(default)]
    pub mini_cog_score: PatchNullable<i32>,
    #[serde(default)]
    pub cognitive_screen_tool: PatchValue<String>,
    #[serde(default)]
    pub cognitive_screen_score: PatchNullable<f64>,
    #[serde(default)]
    pub cognitive_impairment: PatchValue<String>,
    #[serde(default)]
    pub capacity_concern: PatchValue<String>,
    #[serde(default)]
    pub falls_in_last_12_months: PatchNullable<i32>,
    #[serde(default)]
    pub mobility_aid: PatchValue<String>,
    #[serde(default)]
    pub living_situation: PatchValue<String>,
    #[serde(default)]
    pub care_package: PatchValue<String>,
    #[serde(default)]
    pub frailty_notes: PatchValue<String>,
    #[serde(default)]
    pub systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rhythm: PatchValue<String>,
    #[serde(default)]
    pub murmur_present: PatchValue<String>,
    #[serde(default)]
    pub exercise_tolerance: PatchValue<String>,
    #[serde(default)]
    pub ejection_fraction_percent: PatchNullable<i32>,
    #[serde(default)]
    pub echo_date: PatchNullable<Date>,
    #[serde(default)]
    pub asthma_control: PatchValue<String>,
    #[serde(default)]
    pub copd_control: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_checked: PatchValue<String>,
    #[serde(default)]
    pub rescue_steroids: PatchValue<String>,
    #[serde(default)]
    pub spirometry_fev1_percent: PatchNullable<f64>,
    #[serde(default)]
    pub stop_bang_score: PatchNullable<i32>,
    #[serde(default)]
    pub sleep_apnoea_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub cpap_use: PatchValue<String>,
    #[serde(default)]
    pub oxygen_saturation_percent: PatchNullable<f64>,
    #[serde(default)]
    pub cardiorespiratory_notes: PatchValue<String>,
    #[serde(default)]
    pub anxiety_level: PatchValue<String>,
    #[serde(default)]
    pub depression_screen: PatchValue<String>,
    #[serde(default)]
    pub understands_procedure: PatchValue<String>,
    #[serde(default)]
    pub expectations_realistic: PatchValue<String>,
    #[serde(default)]
    pub shared_decision_making_discussed: PatchValue<String>,
    #[serde(default)]
    pub has_carer: PatchValue<String>,
    #[serde(default)]
    pub transport_home_arranged: PatchValue<String>,
    #[serde(default)]
    pub support_after_discharge: PatchValue<String>,
    #[serde(default)]
    pub health_literacy: PatchValue<String>,
    #[serde(default)]
    pub psychological_support_offered: PatchValue<String>,
    #[serde(default)]
    pub social_notes: PatchValue<String>,
    #[serde(default)]
    pub plan_anaemia: PatchValue<String>,
    #[serde(default)]
    pub referral_anaemia: PatchValue<String>,
    #[serde(default)]
    pub plan_glycaemic_control: PatchValue<String>,
    #[serde(default)]
    pub referral_glycaemic_control: PatchValue<String>,
    #[serde(default)]
    pub plan_smoking: PatchValue<String>,
    #[serde(default)]
    pub referral_smoking: PatchValue<String>,
    #[serde(default)]
    pub plan_alcohol: PatchValue<String>,
    #[serde(default)]
    pub referral_alcohol: PatchValue<String>,
    #[serde(default)]
    pub plan_nutrition: PatchValue<String>,
    #[serde(default)]
    pub referral_nutrition: PatchValue<String>,
    #[serde(default)]
    pub plan_physical_fitness: PatchValue<String>,
    #[serde(default)]
    pub referral_physical_fitness: PatchValue<String>,
    #[serde(default)]
    pub plan_medication: PatchValue<String>,
    #[serde(default)]
    pub referral_medication: PatchValue<String>,
    #[serde(default)]
    pub plan_cardiorespiratory: PatchValue<String>,
    #[serde(default)]
    pub referral_cardiorespiratory: PatchValue<String>,
    #[serde(default)]
    pub responsible_clinician: PatchValue<String>,
    #[serde(default)]
    pub plan_agreed_with_patient: PatchValue<String>,
    #[serde(default)]
    pub plan_shared_with_patient: PatchValue<String>,
    #[serde(default)]
    pub next_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub plan_notes: PatchValue<String>,
    #[serde(default)]
    pub gate_decision: PatchValue<String>,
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
            service_name: self.service_name.apply(current.service_name),
            pathway_stage: self.pathway_stage.apply(current.pathway_stage),
            assessment_mode: self.assessment_mode.apply(current.assessment_mode),
            referral_source: self.referral_source.apply(current.referral_source),
            planned_procedure: self.planned_procedure.apply(current.planned_procedure),
            surgical_specialty: self.surgical_specialty.apply(current.surgical_specialty),
            consultant_surgeon: self.consultant_surgeon.apply(current.consultant_surgeon),
            planned_surgery_date: self.planned_surgery_date.apply(current.planned_surgery_date),
            urgency: self.urgency.apply(current.urgency),
            surgical_severity: self.surgical_severity.apply(current.surgical_severity),
            laterality: self.laterality.apply(current.laterality),
            anticipated_blood_loss_ml: self.anticipated_blood_loss_ml.apply(current.anticipated_blood_loss_ml),
            anticipated_length_of_stay_days: self.anticipated_length_of_stay_days.apply(current.anticipated_length_of_stay_days),
            interpreter_required: self.interpreter_required.apply(current.interpreter_required),
            interpreter_language: self.interpreter_language.apply(current.interpreter_language),
            condition_cardiac: self.condition_cardiac.apply(current.condition_cardiac),
            condition_respiratory: self.condition_respiratory.apply(current.condition_respiratory),
            condition_renal: self.condition_renal.apply(current.condition_renal),
            condition_hepatic: self.condition_hepatic.apply(current.condition_hepatic),
            condition_stroke: self.condition_stroke.apply(current.condition_stroke),
            condition_cancer: self.condition_cancer.apply(current.condition_cancer),
            condition_rheumatological: self.condition_rheumatological.apply(current.condition_rheumatological),
            condition_thyroid: self.condition_thyroid.apply(current.condition_thyroid),
            condition_other: self.condition_other.apply(current.condition_other),
            previous_surgery: self.previous_surgery.apply(current.previous_surgery),
            previous_surgery_detail: self.previous_surgery_detail.apply(current.previous_surgery_detail),
            previous_anaesthetic_complication: self.previous_anaesthetic_complication.apply(current.previous_anaesthetic_complication),
            previous_anaesthetic_complication_detail: self.previous_anaesthetic_complication_detail.apply(current.previous_anaesthetic_complication_detail),
            postoperative_nausea_history: self.postoperative_nausea_history.apply(current.postoperative_nausea_history),
            difficult_airway_history: self.difficult_airway_history.apply(current.difficult_airway_history),
            malignant_hyperthermia_history: self.malignant_hyperthermia_history.apply(current.malignant_hyperthermia_history),
            venous_thromboembolism_history: self.venous_thromboembolism_history.apply(current.venous_thromboembolism_history),
            family_history: self.family_history.apply(current.family_history),
            pregnancy_status: self.pregnancy_status.apply(current.pregnancy_status),
            takes_prescription_medicines: self.takes_prescription_medicines.apply(current.takes_prescription_medicines),
            takes_over_the_counter_medicines: self.takes_over_the_counter_medicines.apply(current.takes_over_the_counter_medicines),
            takes_herbal_products: self.takes_herbal_products.apply(current.takes_herbal_products),
            takes_anticoagulant: self.takes_anticoagulant.apply(current.takes_anticoagulant),
            takes_antiplatelet: self.takes_antiplatelet.apply(current.takes_antiplatelet),
            takes_ace_inhibitor_or_arb: self.takes_ace_inhibitor_or_arb.apply(current.takes_ace_inhibitor_or_arb),
            takes_sglt2_inhibitor: self.takes_sglt2_inhibitor.apply(current.takes_sglt2_inhibitor),
            takes_glp1_agonist: self.takes_glp1_agonist.apply(current.takes_glp1_agonist),
            glp1_formulation: self.glp1_formulation.apply(current.glp1_formulation),
            glp1_held_per_guideline: self.glp1_held_per_guideline.apply(current.glp1_held_per_guideline),
            glp1_extended_clear_fluids_confirmed: self.glp1_extended_clear_fluids_confirmed.apply(current.glp1_extended_clear_fluids_confirmed),
            glp1_gi_symptoms: self.glp1_gi_symptoms.apply(current.glp1_gi_symptoms),
            glp1_gi_symptoms_details: self.glp1_gi_symptoms_details.apply(current.glp1_gi_symptoms_details),
            glp1_gastric_ultrasound_performed: self.glp1_gastric_ultrasound_performed.apply(current.glp1_gastric_ultrasound_performed),
            glp1_gastric_ultrasound_findings: self.glp1_gastric_ultrasound_findings.apply(current.glp1_gastric_ultrasound_findings),
            takes_corticosteroid: self.takes_corticosteroid.apply(current.takes_corticosteroid),
            takes_immunosuppressant: self.takes_immunosuppressant.apply(current.takes_immunosuppressant),
            takes_hormone_therapy: self.takes_hormone_therapy.apply(current.takes_hormone_therapy),
            medication_hold_plan_agreed: self.medication_hold_plan_agreed.apply(current.medication_hold_plan_agreed),
            medication_hold_plan_agreed_by: self.medication_hold_plan_agreed_by.apply(current.medication_hold_plan_agreed_by),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            medication_notes: self.medication_notes.apply(current.medication_notes),
            has_drug_allergy: self.has_drug_allergy.apply(current.has_drug_allergy),
            drug_allergy_detail: self.drug_allergy_detail.apply(current.drug_allergy_detail),
            has_food_allergy: self.has_food_allergy.apply(current.has_food_allergy),
            food_allergy_detail: self.food_allergy_detail.apply(current.food_allergy_detail),
            has_latex_allergy: self.has_latex_allergy.apply(current.has_latex_allergy),
            has_adhesive_allergy: self.has_adhesive_allergy.apply(current.has_adhesive_allergy),
            has_contrast_allergy: self.has_contrast_allergy.apply(current.has_contrast_allergy),
            allergy_severity: self.allergy_severity.apply(current.allergy_severity),
            adrenaline_auto_injector: self.adrenaline_auto_injector.apply(current.adrenaline_auto_injector),
            allergy_notes: self.allergy_notes.apply(current.allergy_notes),
            bloods_sample_date: self.bloods_sample_date.apply(current.bloods_sample_date),
            haemoglobin_g_per_l: self.haemoglobin_g_per_l.apply(current.haemoglobin_g_per_l),
            mean_cell_volume_fl: self.mean_cell_volume_fl.apply(current.mean_cell_volume_fl),
            ferritin_ug_per_l: self.ferritin_ug_per_l.apply(current.ferritin_ug_per_l),
            transferrin_saturation_percent: self.transferrin_saturation_percent.apply(current.transferrin_saturation_percent),
            vitamin_b12_ng_per_l: self.vitamin_b12_ng_per_l.apply(current.vitamin_b12_ng_per_l),
            folate_ug_per_l: self.folate_ug_per_l.apply(current.folate_ug_per_l),
            c_reactive_protein_mg_per_l: self.c_reactive_protein_mg_per_l.apply(current.c_reactive_protein_mg_per_l),
            creatinine_umol_per_l: self.creatinine_umol_per_l.apply(current.creatinine_umol_per_l),
            egfr_ml_per_min: self.egfr_ml_per_min.apply(current.egfr_ml_per_min),
            anaemia_known_cause: self.anaemia_known_cause.apply(current.anaemia_known_cause),
            anaemia_treatment_started: self.anaemia_treatment_started.apply(current.anaemia_treatment_started),
            anaemia_treatment_route: self.anaemia_treatment_route.apply(current.anaemia_treatment_route),
            anaemia_treatment_start_date: self.anaemia_treatment_start_date.apply(current.anaemia_treatment_start_date),
            previous_transfusion: self.previous_transfusion.apply(current.previous_transfusion),
            group_and_save_done: self.group_and_save_done.apply(current.group_and_save_done),
            anaemia_notes: self.anaemia_notes.apply(current.anaemia_notes),
            diabetes_type: self.diabetes_type.apply(current.diabetes_type),
            diabetes_duration_years: self.diabetes_duration_years.apply(current.diabetes_duration_years),
            hba1c_mmol_per_mol: self.hba1c_mmol_per_mol.apply(current.hba1c_mmol_per_mol),
            hba1c_sample_date: self.hba1c_sample_date.apply(current.hba1c_sample_date),
            capillary_glucose_mmol_per_l: self.capillary_glucose_mmol_per_l.apply(current.capillary_glucose_mmol_per_l),
            diabetes_treatment: self.diabetes_treatment.apply(current.diabetes_treatment),
            insulin_regimen: self.insulin_regimen.apply(current.insulin_regimen),
            hypoglycaemia_awareness: self.hypoglycaemia_awareness.apply(current.hypoglycaemia_awareness),
            diabetes_team_review: self.diabetes_team_review.apply(current.diabetes_team_review),
            diabetes_team_review_date: self.diabetes_team_review_date.apply(current.diabetes_team_review_date),
            foot_check_done: self.foot_check_done.apply(current.foot_check_done),
            glycaemic_notes: self.glycaemic_notes.apply(current.glycaemic_notes),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            cigarettes_per_day: self.cigarettes_per_day.apply(current.cigarettes_per_day),
            pack_years: self.pack_years.apply(current.pack_years),
            quit_date: self.quit_date.apply(current.quit_date),
            smoking_cessation_offered: self.smoking_cessation_offered.apply(current.smoking_cessation_offered),
            smoking_cessation_accepted: self.smoking_cessation_accepted.apply(current.smoking_cessation_accepted),
            nicotine_replacement: self.nicotine_replacement.apply(current.nicotine_replacement),
            vaping: self.vaping.apply(current.vaping),
            smoking_notes: self.smoking_notes.apply(current.smoking_notes),
            alcohol_units_per_week: self.alcohol_units_per_week.apply(current.alcohol_units_per_week),
            audit_c_frequency: self.audit_c_frequency.apply(current.audit_c_frequency),
            audit_c_typical_quantity: self.audit_c_typical_quantity.apply(current.audit_c_typical_quantity),
            audit_c_binge_frequency: self.audit_c_binge_frequency.apply(current.audit_c_binge_frequency),
            alcohol_dependence_features: self.alcohol_dependence_features.apply(current.alcohol_dependence_features),
            alcohol_reduction_plan_agreed: self.alcohol_reduction_plan_agreed.apply(current.alcohol_reduction_plan_agreed),
            alcohol_services_referral: self.alcohol_services_referral.apply(current.alcohol_services_referral),
            recreational_drug_use: self.recreational_drug_use.apply(current.recreational_drug_use),
            recreational_drug_detail: self.recreational_drug_detail.apply(current.recreational_drug_detail),
            alcohol_notes: self.alcohol_notes.apply(current.alcohol_notes),
            height_as_cm: self.height_as_cm.apply(current.height_as_cm),
            weight_as_kg: self.weight_as_kg.apply(current.weight_as_kg),
            body_mass_index: self.body_mass_index.apply(current.body_mass_index),
            usual_weight_as_kg: self.usual_weight_as_kg.apply(current.usual_weight_as_kg),
            weight_loss_percent: self.weight_loss_percent.apply(current.weight_loss_percent),
            weight_loss_is_intentional: self.weight_loss_is_intentional.apply(current.weight_loss_is_intentional),
            acutely_ill: self.acutely_ill.apply(current.acutely_ill),
            no_nutritional_intake_over_5_days: self.no_nutritional_intake_over_5_days.apply(current.no_nutritional_intake_over_5_days),
            appetite: self.appetite.apply(current.appetite),
            oral_nutritional_supplements: self.oral_nutritional_supplements.apply(current.oral_nutritional_supplements),
            immunonutrition: self.immunonutrition.apply(current.immunonutrition),
            dietitian_referral: self.dietitian_referral.apply(current.dietitian_referral),
            nutrition_notes: self.nutrition_notes.apply(current.nutrition_notes),
            usual_activity_level: self.usual_activity_level.apply(current.usual_activity_level),
            climbs_flight_of_stairs: self.climbs_flight_of_stairs.apply(current.climbs_flight_of_stairs),
            metabolic_equivalents: self.metabolic_equivalents.apply(current.metabolic_equivalents),
            duke_activity_status_index: self.duke_activity_status_index.apply(current.duke_activity_status_index),
            six_minute_walk_metres: self.six_minute_walk_metres.apply(current.six_minute_walk_metres),
            cpet_anaerobic_threshold: self.cpet_anaerobic_threshold.apply(current.cpet_anaerobic_threshold),
            cpet_peak_vo2: self.cpet_peak_vo2.apply(current.cpet_peak_vo2),
            grip_strength_kg: self.grip_strength_kg.apply(current.grip_strength_kg),
            prehabilitation_offered: self.prehabilitation_offered.apply(current.prehabilitation_offered),
            prehabilitation_enrolled: self.prehabilitation_enrolled.apply(current.prehabilitation_enrolled),
            prehabilitation_sessions_per_week: self.prehabilitation_sessions_per_week.apply(current.prehabilitation_sessions_per_week),
            prehabilitation_start_date: self.prehabilitation_start_date.apply(current.prehabilitation_start_date),
            protein_supplementation_recommended: self.protein_supplementation_recommended.apply(current.protein_supplementation_recommended),
            fitness_notes: self.fitness_notes.apply(current.fitness_notes),
            clinical_frailty_scale: self.clinical_frailty_scale.apply(current.clinical_frailty_scale),
            fried_weakness: self.fried_weakness.apply(current.fried_weakness),
            fried_slowness: self.fried_slowness.apply(current.fried_slowness),
            fried_low_physical_activity: self.fried_low_physical_activity.apply(current.fried_low_physical_activity),
            fried_exhaustion: self.fried_exhaustion.apply(current.fried_exhaustion),
            fried_unintentional_weight_loss: self.fried_unintentional_weight_loss.apply(current.fried_unintentional_weight_loss),
            risk_analysis_index_score: self.risk_analysis_index_score.apply(current.risk_analysis_index_score),
            mini_cog_performed: self.mini_cog_performed.apply(current.mini_cog_performed),
            mini_cog_score: self.mini_cog_score.apply(current.mini_cog_score),
            cognitive_screen_tool: self.cognitive_screen_tool.apply(current.cognitive_screen_tool),
            cognitive_screen_score: self.cognitive_screen_score.apply(current.cognitive_screen_score),
            cognitive_impairment: self.cognitive_impairment.apply(current.cognitive_impairment),
            capacity_concern: self.capacity_concern.apply(current.capacity_concern),
            falls_in_last_12_months: self.falls_in_last_12_months.apply(current.falls_in_last_12_months),
            mobility_aid: self.mobility_aid.apply(current.mobility_aid),
            living_situation: self.living_situation.apply(current.living_situation),
            care_package: self.care_package.apply(current.care_package),
            frailty_notes: self.frailty_notes.apply(current.frailty_notes),
            systolic_bp: self.systolic_bp.apply(current.systolic_bp),
            diastolic_bp: self.diastolic_bp.apply(current.diastolic_bp),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            heart_rhythm: self.heart_rhythm.apply(current.heart_rhythm),
            murmur_present: self.murmur_present.apply(current.murmur_present),
            exercise_tolerance: self.exercise_tolerance.apply(current.exercise_tolerance),
            ejection_fraction_percent: self.ejection_fraction_percent.apply(current.ejection_fraction_percent),
            echo_date: self.echo_date.apply(current.echo_date),
            asthma_control: self.asthma_control.apply(current.asthma_control),
            copd_control: self.copd_control.apply(current.copd_control),
            inhaler_technique_checked: self.inhaler_technique_checked.apply(current.inhaler_technique_checked),
            rescue_steroids: self.rescue_steroids.apply(current.rescue_steroids),
            spirometry_fev1_percent: self.spirometry_fev1_percent.apply(current.spirometry_fev1_percent),
            stop_bang_score: self.stop_bang_score.apply(current.stop_bang_score),
            sleep_apnoea_diagnosis: self.sleep_apnoea_diagnosis.apply(current.sleep_apnoea_diagnosis),
            cpap_use: self.cpap_use.apply(current.cpap_use),
            oxygen_saturation_percent: self.oxygen_saturation_percent.apply(current.oxygen_saturation_percent),
            cardiorespiratory_notes: self.cardiorespiratory_notes.apply(current.cardiorespiratory_notes),
            anxiety_level: self.anxiety_level.apply(current.anxiety_level),
            depression_screen: self.depression_screen.apply(current.depression_screen),
            understands_procedure: self.understands_procedure.apply(current.understands_procedure),
            expectations_realistic: self.expectations_realistic.apply(current.expectations_realistic),
            shared_decision_making_discussed: self.shared_decision_making_discussed.apply(current.shared_decision_making_discussed),
            has_carer: self.has_carer.apply(current.has_carer),
            transport_home_arranged: self.transport_home_arranged.apply(current.transport_home_arranged),
            support_after_discharge: self.support_after_discharge.apply(current.support_after_discharge),
            health_literacy: self.health_literacy.apply(current.health_literacy),
            psychological_support_offered: self.psychological_support_offered.apply(current.psychological_support_offered),
            social_notes: self.social_notes.apply(current.social_notes),
            plan_anaemia: self.plan_anaemia.apply(current.plan_anaemia),
            referral_anaemia: self.referral_anaemia.apply(current.referral_anaemia),
            plan_glycaemic_control: self.plan_glycaemic_control.apply(current.plan_glycaemic_control),
            referral_glycaemic_control: self.referral_glycaemic_control.apply(current.referral_glycaemic_control),
            plan_smoking: self.plan_smoking.apply(current.plan_smoking),
            referral_smoking: self.referral_smoking.apply(current.referral_smoking),
            plan_alcohol: self.plan_alcohol.apply(current.plan_alcohol),
            referral_alcohol: self.referral_alcohol.apply(current.referral_alcohol),
            plan_nutrition: self.plan_nutrition.apply(current.plan_nutrition),
            referral_nutrition: self.referral_nutrition.apply(current.referral_nutrition),
            plan_physical_fitness: self.plan_physical_fitness.apply(current.plan_physical_fitness),
            referral_physical_fitness: self.referral_physical_fitness.apply(current.referral_physical_fitness),
            plan_medication: self.plan_medication.apply(current.plan_medication),
            referral_medication: self.referral_medication.apply(current.referral_medication),
            plan_cardiorespiratory: self.plan_cardiorespiratory.apply(current.plan_cardiorespiratory),
            referral_cardiorespiratory: self.referral_cardiorespiratory.apply(current.referral_cardiorespiratory),
            responsible_clinician: self.responsible_clinician.apply(current.responsible_clinician),
            plan_agreed_with_patient: self.plan_agreed_with_patient.apply(current.plan_agreed_with_patient),
            plan_shared_with_patient: self.plan_shared_with_patient.apply(current.plan_shared_with_patient),
            next_review_date: self.next_review_date.apply(current.next_review_date),
            plan_notes: self.plan_notes.apply(current.plan_notes),
            gate_decision: self.gate_decision.apply(current.gate_decision),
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
        .prefix("api/perioperative-optimization/perioperative_optimizations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
