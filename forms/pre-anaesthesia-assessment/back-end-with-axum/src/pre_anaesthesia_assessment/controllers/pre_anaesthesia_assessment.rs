#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pre_anaesthesia_assessments::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    pub site_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_time: Option<String>,
    pub planned_procedure: String,
    pub surgical_specialty: String,
    pub urgency: String,
    pub laterality: String,
    pub surgical_severity: String,
    pub anticipated_blood_loss_ml: Option<i32>,
    pub anticipated_duration_minutes: Option<i32>,
    pub consultant_surgeon: String,
    #[validate(custom(function = "plausible_date"))]
    pub planned_date: Option<Date>,
    pub systolic_bp: Option<i32>,
    pub diastolic_bp: Option<i32>,
    pub heart_rate: Option<i32>,
    pub respiratory_rate: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub spo2_percent: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature_celsius: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub capillary_refill_seconds: Option<f64>,
    pub pain_score_0_10: Option<i32>,
    pub on_room_air: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub supplemental_oxygen_litres: Option<f64>,
    pub mallampati_class: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub thyromental_distance_cm: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub mouth_opening_cm: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub inter_incisor_gap_cm: Option<f64>,
    pub neck_rom: String,
    pub cervical_spine_stability: String,
    pub dentition: String,
    pub beard: String,
    pub upper_lip_bite_test: String,
    pub prior_difficult_intubation: String,
    pub stopbang_snoring: String,
    pub stopbang_tired: String,
    pub stopbang_observed_apnoea: String,
    pub stopbang_pressure: String,
    pub stopbang_bmi_gt35: String,
    pub stopbang_age_gt50: String,
    pub stopbang_neck_gt40: String,
    pub stopbang_male: String,
    #[validate(length(max = TEXT_MAX))]
    pub airway_notes: String,
    pub heart_rhythm: String,
    pub murmur_present: String,
    pub murmur_description: String,
    pub peripheral_pulses: String,
    pub jvp_raised: String,
    pub peripheral_oedema: String,
    pub ecg_performed: String,
    pub ecg_rhythm: String,
    pub ecg_rate_bpm: Option<i32>,
    pub ecg_axis: String,
    pub ecg_ischaemic_changes: String,
    #[validate(length(max = TEXT_MAX))]
    pub ecg_notes: String,
    pub echo_performed: String,
    pub echo_ef_percent: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub echo_notes: String,
    pub history_ihd: String,
    pub history_chf: String,
    pub history_stroke_tia: String,
    pub recent_mi_within_3_months: String,
    pub pacemaker_or_icd: String,
    pub severe_valve_dysfunction: String,
    pub active_angina: String,
    pub breath_sounds: String,
    pub wheeze: String,
    pub crackles: String,
    pub crepitations: String,
    pub chest_wall_deformity: String,
    pub asthma: String,
    pub copd: String,
    pub cxr_performed: String,
    #[validate(length(max = TEXT_MAX))]
    pub cxr_findings: String,
    pub pft_performed: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub pft_fev1_percent_predicted: Option<f64>,
    #[validate(range(min = -9.99, max = 9.99))]
    pub pft_fev1_fvc_ratio: Option<f64>,
    pub smoking_status: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub pack_years: Option<f64>,
    pub covid_history: String,
    pub days_since_covid: Option<i32>,
    pub covid_unresolved_symptoms: String,
    pub gcs_total: Option<i32>,
    pub gcs_eye: Option<i32>,
    pub gcs_verbal: Option<i32>,
    pub gcs_motor: Option<i32>,
    pub cognition_tool: String,
    pub cognition_score: Option<i32>,
    pub cognitive_impairment: String,
    pub capacity_concern: String,
    #[validate(length(max = TEXT_MAX))]
    pub cranial_nerves_notes: String,
    pub motor_power: String,
    #[validate(length(max = TEXT_MAX))]
    pub sensory_notes: String,
    pub reflexes: String,
    pub recent_stroke_tia: String,
    pub days_since_stroke_tia: Option<i32>,
    pub seizure_disorder: String,
    pub creatinine_umol_l: Option<i32>,
    pub egfr_ml_min_1_73m2: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub urea_mmol_l: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub potassium_mmol_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub sodium_mmol_l: Option<f64>,
    pub dialysis_status: String,
    pub ckd_stage: String,
    pub bilirubin_umol_l: Option<i32>,
    pub alt_u_l: Option<i32>,
    pub ast_u_l: Option<i32>,
    pub alp_u_l: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub albumin_g_l: Option<f64>,
    pub chronic_liver_disease: String,
    pub child_pugh_class: String,
    pub hb_g_l: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub wcc_10_9_l: Option<f64>,
    pub platelets_10_9_l: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub mcv_fl: Option<f64>,
    pub ferritin_ug_l: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub transferrin_saturation_percent: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub inr: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub aptt_seconds: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub fibrinogen_g_l: Option<f64>,
    pub on_anticoagulant: String,
    pub anticoagulant_type: String,
    pub anticoagulant_hold_plan: String,
    pub group_and_save: String,
    pub crossmatch_units: Option<i32>,
    #[validate(custom(function = "plausible_date"))]
    pub last_transfusion_date: Option<Date>,
    pub anaemia_severity: String,
    pub diabetes_type: String,
    pub diabetes_on_insulin: String,
    pub hba1c_mmol_mol: Option<i32>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub fasting_glucose_mmol_l: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub random_glucose_mmol_l: Option<f64>,
    pub diabetes_control: String,
    pub diabetes_complications: String,
    pub thyroid_status: String,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub tsh_mu_l: Option<f64>,
    pub adrenal_status: String,
    pub on_long_term_steroids: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub steroid_dose_mg: Option<f64>,
    pub steroid_cover_plan: String,
    pub abdominal_exam: String,
    #[validate(length(max = TEXT_MAX))]
    pub abdominal_notes: String,
    pub reflux_symptoms: String,
    pub hiatus_hernia: String,
    pub previous_gastric_surgery: String,
    pub ng_tube: String,
    pub stoma: String,
    pub fasting_confirmed: String,
    pub last_solid_food_at: Option<DateTimeWithTimeZone>,
    pub last_clear_fluid_at: Option<DateTimeWithTimeZone>,
    pub rapid_sequence_induction_needed: String,
    pub spine_exam: String,
    #[validate(length(max = TEXT_MAX))]
    pub spine_notes: String,
    pub neuraxial_suitable: String,
    pub joint_rom_hip: String,
    pub joint_rom_shoulder: String,
    pub joint_rom_neck: String,
    pub skin_iv_access: String,
    pub skin_block_site: String,
    pub pressure_ulcer_risk: String,
    pub name: String,
    pub dose: String,
    pub route: String,
    pub frequency: String,
    pub indication: String,
    pub class: String,
    pub perioperative_action: String,
    pub perioperative_notes: String,
    pub last_dose_at: Option<DateTimeWithTimeZone>,
    pub allergen: String,
    pub category: String,
    pub reaction_type: String,
    pub reaction_severity: String,
    pub reaction_notes: String,
    pub verified: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub mets_estimate: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub dasi_score: Option<f64>,
    pub ecog_performance_status: Option<i32>,
    pub clinical_frailty_scale: Option<i32>,
    pub six_minute_walk_metres: Option<i32>,
    pub sts_one_minute_reps: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub tug_seconds: Option<f64>,
    pub cpet_performed: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub cpet_vo2_peak_ml_kg_min: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub cpet_anaerobic_threshold_ml_kg_min: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub cpet_notes: String,
    pub malnutrition_risk: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub unintentional_weight_loss_kg: Option<f64>,
    pub technique: String,
    pub airway_plan: String,
    pub rsi_planned: String,
    pub monitoring_level: String,
    pub analgesia_plan: String,
    pub regional_block_planned: String,
    pub dvt_prophylaxis: String,
    pub antibiotic_prophylaxis: String,
    pub post_op_disposition: String,
    pub anticipated_length_of_stay_days: Option<i32>,
    pub special_equipment: String,
    pub blood_products_required: String,
    #[validate(length(max = TEXT_MAX))]
    pub proforma_header_department: String,
    #[validate(length(max = TEXT_MAX))]
    pub proforma_header_registration_date: String,
    #[validate(length(max = TEXT_MAX))]
    pub proforma_header_pre_op_diagnosis: String,
    pub prev_anaes_anaesthetic_difficulty: bool,
    pub prev_anaes_abnormal_reaction: bool,
    pub prev_anaes_ponv: bool,
    pub prev_anaes_malignant_hyperpyrexia: bool,
    pub prev_anaes_difficult_intubation: bool,
    pub prev_anaes_difficult_spinal_or_epidural: bool,
    pub addiction_alcohol: bool,
    pub addiction_smoking: bool,
    pub addiction_fast_score3_or_more: bool,
    pub addiction_betel: bool,
    pub addiction_drugs: bool,
    pub addiction_other: bool,
    #[validate(length(max = TEXT_MAX))]
    pub addiction_other_details: String,
    pub pmh_proforma_hypertension: bool,
    pub pmh_proforma_mi: bool,
    pub pmh_proforma_mi_within_past6_months: bool,
    pub pmh_proforma_angina_or_chest_pain: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_angina_triggers: String,
    pub pmh_proforma_heart_failure: bool,
    pub pmh_proforma_dyspnoea: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_dyspnoea_subtypes: String,
    pub pmh_proforma_palpitation: bool,
    pub pmh_proforma_arrhythmia: bool,
    pub pmh_proforma_syncope_or_fainting: bool,
    pub pmh_proforma_heart_murmur: bool,
    pub pmh_proforma_rheumatic_fever: bool,
    pub pmh_proforma_pacemaker: bool,
    pub pmh_proforma_pacemaker_last_check_within6_months: bool,
    pub pmh_proforma_implanted_icd_crtd: bool,
    pub pmh_proforma_angioplasty: bool,
    pub pmh_proforma_stenting: bool,
    pub pmh_proforma_stenting_within_past6_months: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_stent_type: String,
    pub pmh_proforma_valve_disease: bool,
    pub pmh_proforma_cardiac_surgery: bool,
    pub pmh_proforma_cardiac_surgery_within_past_year: bool,
    pub pmh_proforma_peripheral_vascular_disease: bool,
    pub pmh_proforma_ischemic_heart_disease: bool,
    pub pmh_proforma_asthma: bool,
    pub pmh_proforma_copd: bool,
    pub pmh_proforma_tb: bool,
    pub pmh_proforma_bronchiectasis: bool,
    pub pmh_proforma_previous_hospital_admission: bool,
    pub pmh_proforma_icu_admission: bool,
    pub pmh_proforma_on_home_oxygen_or_nebulizers: bool,
    pub pmh_proforma_uses_inhaler_daily_or_more: bool,
    pub pmh_proforma_flu_cough_sputum: bool,
    pub pmh_proforma_haemoptysis: bool,
    pub pmh_proforma_sleep_apnoea: bool,
    pub pmh_proforma_sleep_apnoea_using_cpap: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_stop_bang_risk: String,
    pub pmh_proforma_other_respiratory_disease: bool,
    pub pmh_proforma_diabetes_mellitus: bool,
    pub pmh_proforma_diabetes_diet_controlled: bool,
    pub pmh_proforma_diabetes_drug_controlled: bool,
    pub pmh_proforma_diabetes_insulin_controlled: bool,
    pub pmh_proforma_diabetes_hba1c_over69: bool,
    pub pmh_proforma_hypothyroid: bool,
    pub pmh_proforma_hyperthyroid: bool,
    pub pmh_proforma_stroke_or_tia: bool,
    pub pmh_proforma_stroke_within3_months: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_stroke_residual_disability: String,
    pub pmh_proforma_epilepsy_or_seizures: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_epilepsy_control: String,
    pub pmh_proforma_ms: bool,
    pub pmh_proforma_muscular_dystrophy: bool,
    pub pmh_proforma_other_neurological_disease: bool,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_other_neurological_disease_details: String,
    pub pmh_proforma_dementia: bool,
    pub pmh_proforma_creutzfeldt_jakob_disease: bool,
    pub pmh_proforma_growth_hormone_or_gonadotrophin: bool,
    pub pmh_proforma_brain_or_spinal_cord_surgery: bool,
    pub pmh_proforma_four_at_score: Option<i32>,
    pub pmh_proforma_complex_needs: bool,
    pub pmh_proforma_renal_impairment: bool,
    pub pmh_proforma_ckd_stage3: bool,
    pub pmh_proforma_ckd_stage4_or_hemodialysis: bool,
    pub pmh_proforma_liver_disease: bool,
    pub pmh_proforma_clotting_disorders_haemophilia: bool,
    pub pmh_proforma_easy_bruising_prolonged_bleeding: bool,
    pub pmh_proforma_dvt_or_pe: bool,
    pub pmh_proforma_dvt_or_pe_within_past3_months: bool,
    pub pmh_proforma_gord: bool,
    pub pmh_proforma_any_other_disease: bool,
    pub pmh_proforma_chronic_pain: bool,
    pub pmh_proforma_duke_activity_status_index: Option<i32>,
    pub pmh_proforma_mets_score: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub pmh_proforma_ongoing_medications: String,
    pub pmh_proforma_cortisone_prednisone_steroid: bool,
    pub pmh_proforma_blood_transfusion_history: bool,
    pub pmh_proforma_chemotherapy_drugs: bool,
    pub pmh_proforma_radiotherapy: bool,
    pub airway_exam_proforma_mouth_opening: bool,
    pub airway_exam_proforma_loose_teeth: bool,
    pub airway_exam_proforma_denture_missing: bool,
    #[validate(length(max = TEXT_MAX))]
    pub airway_exam_proforma_mp_grade: String,
    pub airway_exam_proforma_micrognathia: bool,
    pub airway_exam_proforma_tm_distance_over65: bool,
    pub airway_exam_proforma_mo_distance: bool,
    pub airway_exam_proforma_tm_joint: bool,
    pub airway_exam_proforma_short_neck_rom: bool,
    pub airway_exam_proforma_difficult_airway: bool,
    pub airway_exam_proforma_obesity_scoring: bool,
    pub airway_exam_proforma_spine_back: bool,
    pub airway_exam_proforma_scoliosis: bool,
    pub airway_exam_proforma_vitals_examination: bool,
    pub vitals_proforma_height_cm: Option<f64>,
    pub vitals_proforma_weight_kg: Option<f64>,
    pub vitals_proforma_hr: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub vitals_proforma_bp: String,
    pub vitals_proforma_resp_rate: Option<i32>,
    pub vitals_proforma_spo2: Option<f64>,
    pub vitals_proforma_temp: Option<f64>,
    pub vitals_proforma_bmi: Option<f64>,
    pub gen_exam_proforma_pallor: bool,
    pub gen_exam_proforma_icterus: bool,
    pub gen_exam_proforma_cyanosis: bool,
    pub gen_exam_proforma_clubbing: bool,
    pub gen_exam_proforma_koilonychia: bool,
    pub gen_exam_proforma_lymphadenopathy: bool,
    pub gen_exam_proforma_edema: bool,
    pub gen_exam_proforma_jvp: bool,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_blood_group_haemoglobin: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_differential_n: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_differential_l: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_differential_e: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_differential_m: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_differential_b: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_absolute: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_nc: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_tlc: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_tpc: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_esr: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_crp: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_pcv: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_latex_rast: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_fbs: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_ppbs: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_hba1c: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_na: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_k: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_urea: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_creatinine: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_bilirubin_total: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_bilirubin_direct: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_alk_phosphatase: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_sgpt_alt: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_sgot_ast: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_bt: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_ct: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_pt: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_aptt: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_inr: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_ft3: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_ft4: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_tsh: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_ecg: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_chest_xray: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_pft: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_abg: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_two_d_echo: String,
    pub invest_proforma_lvef_percent: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_tmt: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_ct_scan: String,
    #[validate(length(max = TEXT_MAX))]
    pub invest_proforma_mri: String,
    pub risk_factors_cardiac: bool,
    pub risk_factors_respiratory: bool,
    pub risk_factors_diabetes: bool,
    pub risk_factors_insulin: bool,
    pub risk_factors_bmi_over40: bool,
    pub risk_factors_anticoagulants: bool,
    pub risk_factors_allergies: bool,
    pub risk_factors_antiplatelets: bool,
    pub risk_factors_egfr_under30: bool,
    pub risk_factors_egfr30_to60: bool,
    pub risk_factors_age_over70: bool,
    pub risk_factors_pvd: bool,
    pub risk_factors_liver_disease: bool,
    pub risk_factors_vte_risk: bool,
    pub risk_factors_complex_needs: bool,
    pub risk_factors_anaemia: bool,
    pub risk_factors_neuromuscular_disorders: bool,
    pub risk_factors_others: bool,
    #[validate(length(max = TEXT_MAX))]
    pub risk_factors_others_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_anaesthetic_concerns: String,
    pub anaes_plan_proforma_plan_tiva: bool,
    pub anaes_plan_proforma_plan_ra: bool,
    pub anaes_plan_proforma_plan_other: bool,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_plan_other_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_list_for_ot_defer_not_fit: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_nil_orally_after: String,
    pub anaes_plan_proforma_informed_written_consent: bool,
    pub anaes_plan_proforma_risks_benefits_alternatives_discussed: bool,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_arrange_units_of_blood: String,
    pub anaes_plan_proforma_arrange_post_op_icu: bool,
    pub anaes_plan_proforma_backup: bool,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_do_investigations: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_do_special_orders: String,
    pub anaes_plan_proforma_reviewed_high_risk_anaesthesia: bool,
    pub anaes_plan_proforma_reviewed_consent: bool,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_consultant_anaesthesiologist_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaes_plan_proforma_consultant_anaesthesiologist_signature: String,
    #[serde(default)]
    pub previous_anaesthetic_issues: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub previous_anaesthetic_issues_details: Option<String>,
    #[serde(default)]
    pub family_history_anaesthetic_complications: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub family_history_anaesthetic_complications_details: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pre_anaesthesia_assessments (patient_id, clinician_id, status, \
            site_name, assessment_date, assessment_time, planned_procedure, \
            surgical_specialty, urgency, laterality, surgical_severity, \
            anticipated_blood_loss_ml, anticipated_duration_minutes, consultant_surgeon, \
            planned_date, systolic_bp, diastolic_bp, heart_rate, respiratory_rate, \
            spo2_percent, temperature_celsius, capillary_refill_seconds, \
            pain_score_0_10, on_room_air, supplemental_oxygen_litres, mallampati_class, \
            thyromental_distance_cm, mouth_opening_cm, inter_incisor_gap_cm, neck_rom, \
            cervical_spine_stability, dentition, beard, upper_lip_bite_test, \
            prior_difficult_intubation, stopbang_snoring, stopbang_tired, \
            stopbang_observed_apnoea, stopbang_pressure, stopbang_bmi_gt35, \
            stopbang_age_gt50, stopbang_neck_gt40, stopbang_male, airway_notes, \
            heart_rhythm, murmur_present, murmur_description, peripheral_pulses, \
            jvp_raised, peripheral_oedema, ecg_performed, ecg_rhythm, ecg_rate_bpm, \
            ecg_axis, ecg_ischaemic_changes, ecg_notes, echo_performed, echo_ef_percent, \
            echo_notes, history_ihd, history_chf, history_stroke_tia, \
            recent_mi_within_3_months, pacemaker_or_icd, severe_valve_dysfunction, \
            active_angina, breath_sounds, wheeze, crackles, crepitations, \
            chest_wall_deformity, asthma, copd, cxr_performed, cxr_findings, \
            pft_performed, pft_fev1_percent_predicted, pft_fev1_fvc_ratio, \
            smoking_status, pack_years, covid_history, days_since_covid, \
            covid_unresolved_symptoms, gcs_total, gcs_eye, gcs_verbal, gcs_motor, \
            cognition_tool, cognition_score, cognitive_impairment, capacity_concern, \
            cranial_nerves_notes, motor_power, sensory_notes, reflexes, \
            recent_stroke_tia, days_since_stroke_tia, seizure_disorder, \
            creatinine_umol_l, egfr_ml_min_1_73m2, urea_mmol_l, potassium_mmol_l, \
            sodium_mmol_l, dialysis_status, ckd_stage, bilirubin_umol_l, alt_u_l, \
            ast_u_l, alp_u_l, albumin_g_l, chronic_liver_disease, child_pugh_class, \
            hb_g_l, wcc_10_9_l, platelets_10_9_l, mcv_fl, ferritin_ug_l, \
            transferrin_saturation_percent, inr, aptt_seconds, fibrinogen_g_l, \
            on_anticoagulant, anticoagulant_type, anticoagulant_hold_plan, \
            group_and_save, crossmatch_units, last_transfusion_date, anaemia_severity, \
            diabetes_type, diabetes_on_insulin, hba1c_mmol_mol, fasting_glucose_mmol_l, \
            random_glucose_mmol_l, diabetes_control, diabetes_complications, \
            thyroid_status, tsh_mu_l, adrenal_status, on_long_term_steroids, \
            steroid_dose_mg, steroid_cover_plan, abdominal_exam, abdominal_notes, \
            reflux_symptoms, hiatus_hernia, previous_gastric_surgery, ng_tube, stoma, \
            fasting_confirmed, last_solid_food_at, last_clear_fluid_at, \
            rapid_sequence_induction_needed, spine_exam, spine_notes, \
            neuraxial_suitable, joint_rom_hip, joint_rom_shoulder, joint_rom_neck, \
            skin_iv_access, skin_block_site, pressure_ulcer_risk, name, dose, route, \
            frequency, indication, class, perioperative_action, perioperative_notes, \
            last_dose_at, allergen, category, reaction_type, reaction_severity, \
            reaction_notes, verified, mets_estimate, dasi_score, \
            ecog_performance_status, clinical_frailty_scale, six_minute_walk_metres, \
            sts_one_minute_reps, tug_seconds, cpet_performed, cpet_vo2_peak_ml_kg_min, \
            cpet_anaerobic_threshold_ml_kg_min, cpet_notes, malnutrition_risk, \
            unintentional_weight_loss_kg, technique, airway_plan, rsi_planned, \
            monitoring_level, analgesia_plan, regional_block_planned, dvt_prophylaxis, \
            antibiotic_prophylaxis, post_op_disposition, \
            anticipated_length_of_stay_days, special_equipment, blood_products_required, \
            proforma_header_department, proforma_header_registration_date, \
            proforma_header_pre_op_diagnosis, prev_anaes_anaesthetic_difficulty, \
            prev_anaes_abnormal_reaction, prev_anaes_ponv, \
            prev_anaes_malignant_hyperpyrexia, prev_anaes_difficult_intubation, \
            prev_anaes_difficult_spinal_or_epidural, addiction_alcohol, \
            addiction_smoking, addiction_fast_score3_or_more, addiction_betel, \
            addiction_drugs, addiction_other, addiction_other_details, \
            pmh_proforma_hypertension, pmh_proforma_mi, \
            pmh_proforma_mi_within_past6_months, pmh_proforma_angina_or_chest_pain, \
            pmh_proforma_angina_triggers, pmh_proforma_heart_failure, \
            pmh_proforma_dyspnoea, pmh_proforma_dyspnoea_subtypes, \
            pmh_proforma_palpitation, pmh_proforma_arrhythmia, \
            pmh_proforma_syncope_or_fainting, pmh_proforma_heart_murmur, \
            pmh_proforma_rheumatic_fever, pmh_proforma_pacemaker, \
            pmh_proforma_pacemaker_last_check_within6_months, \
            pmh_proforma_implanted_icd_crtd, pmh_proforma_angioplasty, \
            pmh_proforma_stenting, pmh_proforma_stenting_within_past6_months, \
            pmh_proforma_stent_type, pmh_proforma_valve_disease, \
            pmh_proforma_cardiac_surgery, pmh_proforma_cardiac_surgery_within_past_year, \
            pmh_proforma_peripheral_vascular_disease, \
            pmh_proforma_ischemic_heart_disease, pmh_proforma_asthma, pmh_proforma_copd, \
            pmh_proforma_tb, pmh_proforma_bronchiectasis, \
            pmh_proforma_previous_hospital_admission, pmh_proforma_icu_admission, \
            pmh_proforma_on_home_oxygen_or_nebulizers, \
            pmh_proforma_uses_inhaler_daily_or_more, pmh_proforma_flu_cough_sputum, \
            pmh_proforma_haemoptysis, pmh_proforma_sleep_apnoea, \
            pmh_proforma_sleep_apnoea_using_cpap, pmh_proforma_stop_bang_risk, \
            pmh_proforma_other_respiratory_disease, pmh_proforma_diabetes_mellitus, \
            pmh_proforma_diabetes_diet_controlled, \
            pmh_proforma_diabetes_drug_controlled, \
            pmh_proforma_diabetes_insulin_controlled, \
            pmh_proforma_diabetes_hba1c_over69, pmh_proforma_hypothyroid, \
            pmh_proforma_hyperthyroid, pmh_proforma_stroke_or_tia, \
            pmh_proforma_stroke_within3_months, pmh_proforma_stroke_residual_disability, \
            pmh_proforma_epilepsy_or_seizures, pmh_proforma_epilepsy_control, \
            pmh_proforma_ms, pmh_proforma_muscular_dystrophy, \
            pmh_proforma_other_neurological_disease, \
            pmh_proforma_other_neurological_disease_details, pmh_proforma_dementia, \
            pmh_proforma_creutzfeldt_jakob_disease, \
            pmh_proforma_growth_hormone_or_gonadotrophin, \
            pmh_proforma_brain_or_spinal_cord_surgery, pmh_proforma_four_at_score, \
            pmh_proforma_complex_needs, pmh_proforma_renal_impairment, \
            pmh_proforma_ckd_stage3, pmh_proforma_ckd_stage4_or_hemodialysis, \
            pmh_proforma_liver_disease, pmh_proforma_clotting_disorders_haemophilia, \
            pmh_proforma_easy_bruising_prolonged_bleeding, pmh_proforma_dvt_or_pe, \
            pmh_proforma_dvt_or_pe_within_past3_months, pmh_proforma_gord, \
            pmh_proforma_any_other_disease, pmh_proforma_chronic_pain, \
            pmh_proforma_duke_activity_status_index, pmh_proforma_mets_score, \
            pmh_proforma_ongoing_medications, pmh_proforma_cortisone_prednisone_steroid, \
            pmh_proforma_blood_transfusion_history, pmh_proforma_chemotherapy_drugs, \
            pmh_proforma_radiotherapy, airway_exam_proforma_mouth_opening, \
            airway_exam_proforma_loose_teeth, airway_exam_proforma_denture_missing, \
            airway_exam_proforma_mp_grade, airway_exam_proforma_micrognathia, \
            airway_exam_proforma_tm_distance_over65, airway_exam_proforma_mo_distance, \
            airway_exam_proforma_tm_joint, airway_exam_proforma_short_neck_rom, \
            airway_exam_proforma_difficult_airway, airway_exam_proforma_obesity_scoring, \
            airway_exam_proforma_spine_back, airway_exam_proforma_scoliosis, \
            airway_exam_proforma_vitals_examination, vitals_proforma_height_cm, \
            vitals_proforma_weight_kg, vitals_proforma_hr, vitals_proforma_bp, \
            vitals_proforma_resp_rate, vitals_proforma_spo2, vitals_proforma_temp, \
            vitals_proforma_bmi, gen_exam_proforma_pallor, gen_exam_proforma_icterus, \
            gen_exam_proforma_cyanosis, gen_exam_proforma_clubbing, \
            gen_exam_proforma_koilonychia, gen_exam_proforma_lymphadenopathy, \
            gen_exam_proforma_edema, gen_exam_proforma_jvp, \
            invest_proforma_blood_group_haemoglobin, invest_proforma_differential_n, \
            invest_proforma_differential_l, invest_proforma_differential_e, \
            invest_proforma_differential_m, invest_proforma_differential_b, \
            invest_proforma_absolute, invest_proforma_nc, invest_proforma_tlc, \
            invest_proforma_tpc, invest_proforma_esr, invest_proforma_crp, \
            invest_proforma_pcv, invest_proforma_latex_rast, invest_proforma_fbs, \
            invest_proforma_ppbs, invest_proforma_hba1c, invest_proforma_na, \
            invest_proforma_k, invest_proforma_urea, invest_proforma_creatinine, \
            invest_proforma_bilirubin_total, invest_proforma_bilirubin_direct, \
            invest_proforma_alk_phosphatase, invest_proforma_sgpt_alt, \
            invest_proforma_sgot_ast, invest_proforma_bt, invest_proforma_ct, \
            invest_proforma_pt, invest_proforma_aptt, invest_proforma_inr, \
            invest_proforma_ft3, invest_proforma_ft4, invest_proforma_tsh, \
            invest_proforma_ecg, invest_proforma_chest_xray, invest_proforma_pft, \
            invest_proforma_abg, invest_proforma_two_d_echo, \
            invest_proforma_lvef_percent, invest_proforma_tmt, invest_proforma_ct_scan, \
            invest_proforma_mri, risk_factors_cardiac, risk_factors_respiratory, \
            risk_factors_diabetes, risk_factors_insulin, risk_factors_bmi_over40, \
            risk_factors_anticoagulants, risk_factors_allergies, \
            risk_factors_antiplatelets, risk_factors_egfr_under30, \
            risk_factors_egfr30_to60, risk_factors_age_over70, risk_factors_pvd, \
            risk_factors_liver_disease, risk_factors_vte_risk, \
            risk_factors_complex_needs, risk_factors_anaemia, \
            risk_factors_neuromuscular_disorders, risk_factors_others, \
            risk_factors_others_details, anaes_plan_proforma_anaesthetic_concerns, \
            anaes_plan_proforma_plan_tiva, anaes_plan_proforma_plan_ra, \
            anaes_plan_proforma_plan_other, anaes_plan_proforma_plan_other_details, \
            anaes_plan_proforma_list_for_ot_defer_not_fit, \
            anaes_plan_proforma_nil_orally_after, \
            anaes_plan_proforma_informed_written_consent, \
            anaes_plan_proforma_risks_benefits_alternatives_discussed, \
            anaes_plan_proforma_arrange_units_of_blood, \
            anaes_plan_proforma_arrange_post_op_icu, anaes_plan_proforma_backup, \
            anaes_plan_proforma_do_investigations, \
            anaes_plan_proforma_do_special_orders, \
            anaes_plan_proforma_reviewed_high_risk_anaesthesia, \
            anaes_plan_proforma_reviewed_consent, \
            anaes_plan_proforma_consultant_anaesthesiologist_name, \
            anaes_plan_proforma_consultant_anaesthesiologist_signature, \
            previous_anaesthetic_issues, previous_anaesthetic_issues_details, \
            family_history_anaesthetic_complications, \
            family_history_anaesthetic_complications_details) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, \
            $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, \
            $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, \
            $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, $79, $80, \
            $81, $82, $83, $84, $85, $86, $87, $88, $89, $90, $91, $92, $93, $94, $95, \
            $96, $97, $98, $99, $100, $101, $102, $103, $104, $105, $106, $107, $108, \
            $109, $110, $111, $112, $113, $114, $115, $116, $117, $118, $119, $120, \
            $121, $122, $123, $124, $125, $126, $127, $128, $129, $130, $131, $132, \
            $133, $134, $135, $136, $137, $138, $139, $140, $141, $142, $143, $144, \
            $145, $146, $147, $148, $149, $150, $151, $152, $153, $154, $155, $156, \
            $157, $158, $159, $160, $161, $162, $163, $164, $165, $166, $167, $168, \
            $169, $170, $171, $172, $173, $174, $175, $176, $177, $178, $179, $180, \
            $181, $182, $183, $184, $185, $186, $187, $188, $189, $190, $191, $192, \
            $193, $194, $195, $196, $197, $198, $199, $200, $201, $202, $203, $204, \
            $205, $206, $207, $208, $209, $210, $211, $212, $213, $214, $215, $216, \
            $217, $218, $219, $220, $221, $222, $223, $224, $225, $226, $227, $228, \
            $229, $230, $231, $232, $233, $234, $235, $236, $237, $238, $239, $240, \
            $241, $242, $243, $244, $245, $246, $247, $248, $249, $250, $251, $252, \
            $253, $254, $255, $256, $257, $258, $259, $260, $261, $262, $263, $264, \
            $265, $266, $267, $268, $269, $270, $271, $272, $273, $274, $275, $276, \
            $277, $278, $279, $280, $281, $282, $283, $284, $285, $286, $287, $288, \
            $289, $290, $291, $292, $293, $294, $295, $296, $297, $298, $299, $300, \
            $301, $302, $303, $304, $305, $306, $307, $308, $309, $310, $311, $312, \
            $313, $314, $315, $316, $317, $318, $319, $320, $321, $322, $323, $324, \
            $325, $326, $327, $328, $329, $330, $331, $332, $333, $334, $335, $336, \
            $337, $338, $339, $340, $341, $342, $343, $344, $345, $346, $347, $348, \
            $349, $350, $351, $352, $353, $354, $355, $356, $357, $358, $359, $360, \
            $361, $362, $363, $364, $365, $366, $367, $368, $369, $370, $371, $372, \
            $373, $374, $375, $376, $377, $378, $379, $380, $381, $382, $383, $384, \
            $385, $386, $387, $388, $389, $390, $391, $392, $393, $394, $395, $396, \
            $397, $398, $399, $400, $401, $402, $403, $404, $405, $406, COALESCE($407, \
            ''), COALESCE($408, ''), COALESCE($409, ''), COALESCE($410, '')) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.planned_procedure)
        .bind(&self.surgical_specialty)
        .bind(&self.urgency)
        .bind(&self.laterality)
        .bind(&self.surgical_severity)
        .bind(self.anticipated_blood_loss_ml)
        .bind(self.anticipated_duration_minutes)
        .bind(&self.consultant_surgeon)
        .bind(self.planned_date)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.heart_rate)
        .bind(self.respiratory_rate)
        .bind(self.spo2_percent)
        .bind(self.temperature_celsius)
        .bind(self.capillary_refill_seconds)
        .bind(self.pain_score_0_10)
        .bind(&self.on_room_air)
        .bind(self.supplemental_oxygen_litres)
        .bind(&self.mallampati_class)
        .bind(self.thyromental_distance_cm)
        .bind(self.mouth_opening_cm)
        .bind(self.inter_incisor_gap_cm)
        .bind(&self.neck_rom)
        .bind(&self.cervical_spine_stability)
        .bind(&self.dentition)
        .bind(&self.beard)
        .bind(&self.upper_lip_bite_test)
        .bind(&self.prior_difficult_intubation)
        .bind(&self.stopbang_snoring)
        .bind(&self.stopbang_tired)
        .bind(&self.stopbang_observed_apnoea)
        .bind(&self.stopbang_pressure)
        .bind(&self.stopbang_bmi_gt35)
        .bind(&self.stopbang_age_gt50)
        .bind(&self.stopbang_neck_gt40)
        .bind(&self.stopbang_male)
        .bind(&self.airway_notes)
        .bind(&self.heart_rhythm)
        .bind(&self.murmur_present)
        .bind(&self.murmur_description)
        .bind(&self.peripheral_pulses)
        .bind(&self.jvp_raised)
        .bind(&self.peripheral_oedema)
        .bind(&self.ecg_performed)
        .bind(&self.ecg_rhythm)
        .bind(self.ecg_rate_bpm)
        .bind(&self.ecg_axis)
        .bind(&self.ecg_ischaemic_changes)
        .bind(&self.ecg_notes)
        .bind(&self.echo_performed)
        .bind(self.echo_ef_percent)
        .bind(&self.echo_notes)
        .bind(&self.history_ihd)
        .bind(&self.history_chf)
        .bind(&self.history_stroke_tia)
        .bind(&self.recent_mi_within_3_months)
        .bind(&self.pacemaker_or_icd)
        .bind(&self.severe_valve_dysfunction)
        .bind(&self.active_angina)
        .bind(&self.breath_sounds)
        .bind(&self.wheeze)
        .bind(&self.crackles)
        .bind(&self.crepitations)
        .bind(&self.chest_wall_deformity)
        .bind(&self.asthma)
        .bind(&self.copd)
        .bind(&self.cxr_performed)
        .bind(&self.cxr_findings)
        .bind(&self.pft_performed)
        .bind(self.pft_fev1_percent_predicted)
        .bind(self.pft_fev1_fvc_ratio)
        .bind(&self.smoking_status)
        .bind(self.pack_years)
        .bind(&self.covid_history)
        .bind(self.days_since_covid)
        .bind(&self.covid_unresolved_symptoms)
        .bind(self.gcs_total)
        .bind(self.gcs_eye)
        .bind(self.gcs_verbal)
        .bind(self.gcs_motor)
        .bind(&self.cognition_tool)
        .bind(self.cognition_score)
        .bind(&self.cognitive_impairment)
        .bind(&self.capacity_concern)
        .bind(&self.cranial_nerves_notes)
        .bind(&self.motor_power)
        .bind(&self.sensory_notes)
        .bind(&self.reflexes)
        .bind(&self.recent_stroke_tia)
        .bind(self.days_since_stroke_tia)
        .bind(&self.seizure_disorder)
        .bind(self.creatinine_umol_l)
        .bind(self.egfr_ml_min_1_73m2)
        .bind(self.urea_mmol_l)
        .bind(self.potassium_mmol_l)
        .bind(self.sodium_mmol_l)
        .bind(&self.dialysis_status)
        .bind(&self.ckd_stage)
        .bind(self.bilirubin_umol_l)
        .bind(self.alt_u_l)
        .bind(self.ast_u_l)
        .bind(self.alp_u_l)
        .bind(self.albumin_g_l)
        .bind(&self.chronic_liver_disease)
        .bind(&self.child_pugh_class)
        .bind(self.hb_g_l)
        .bind(self.wcc_10_9_l)
        .bind(self.platelets_10_9_l)
        .bind(self.mcv_fl)
        .bind(self.ferritin_ug_l)
        .bind(self.transferrin_saturation_percent)
        .bind(self.inr)
        .bind(self.aptt_seconds)
        .bind(self.fibrinogen_g_l)
        .bind(&self.on_anticoagulant)
        .bind(&self.anticoagulant_type)
        .bind(&self.anticoagulant_hold_plan)
        .bind(&self.group_and_save)
        .bind(self.crossmatch_units)
        .bind(self.last_transfusion_date)
        .bind(&self.anaemia_severity)
        .bind(&self.diabetes_type)
        .bind(&self.diabetes_on_insulin)
        .bind(self.hba1c_mmol_mol)
        .bind(self.fasting_glucose_mmol_l)
        .bind(self.random_glucose_mmol_l)
        .bind(&self.diabetes_control)
        .bind(&self.diabetes_complications)
        .bind(&self.thyroid_status)
        .bind(self.tsh_mu_l)
        .bind(&self.adrenal_status)
        .bind(&self.on_long_term_steroids)
        .bind(self.steroid_dose_mg)
        .bind(&self.steroid_cover_plan)
        .bind(&self.abdominal_exam)
        .bind(&self.abdominal_notes)
        .bind(&self.reflux_symptoms)
        .bind(&self.hiatus_hernia)
        .bind(&self.previous_gastric_surgery)
        .bind(&self.ng_tube)
        .bind(&self.stoma)
        .bind(&self.fasting_confirmed)
        .bind(self.last_solid_food_at)
        .bind(self.last_clear_fluid_at)
        .bind(&self.rapid_sequence_induction_needed)
        .bind(&self.spine_exam)
        .bind(&self.spine_notes)
        .bind(&self.neuraxial_suitable)
        .bind(&self.joint_rom_hip)
        .bind(&self.joint_rom_shoulder)
        .bind(&self.joint_rom_neck)
        .bind(&self.skin_iv_access)
        .bind(&self.skin_block_site)
        .bind(&self.pressure_ulcer_risk)
        .bind(&self.name)
        .bind(&self.dose)
        .bind(&self.route)
        .bind(&self.frequency)
        .bind(&self.indication)
        .bind(&self.class)
        .bind(&self.perioperative_action)
        .bind(&self.perioperative_notes)
        .bind(self.last_dose_at)
        .bind(&self.allergen)
        .bind(&self.category)
        .bind(&self.reaction_type)
        .bind(&self.reaction_severity)
        .bind(&self.reaction_notes)
        .bind(&self.verified)
        .bind(self.mets_estimate)
        .bind(self.dasi_score)
        .bind(self.ecog_performance_status)
        .bind(self.clinical_frailty_scale)
        .bind(self.six_minute_walk_metres)
        .bind(self.sts_one_minute_reps)
        .bind(self.tug_seconds)
        .bind(&self.cpet_performed)
        .bind(self.cpet_vo2_peak_ml_kg_min)
        .bind(self.cpet_anaerobic_threshold_ml_kg_min)
        .bind(&self.cpet_notes)
        .bind(&self.malnutrition_risk)
        .bind(self.unintentional_weight_loss_kg)
        .bind(&self.technique)
        .bind(&self.airway_plan)
        .bind(&self.rsi_planned)
        .bind(&self.monitoring_level)
        .bind(&self.analgesia_plan)
        .bind(&self.regional_block_planned)
        .bind(&self.dvt_prophylaxis)
        .bind(&self.antibiotic_prophylaxis)
        .bind(&self.post_op_disposition)
        .bind(self.anticipated_length_of_stay_days)
        .bind(&self.special_equipment)
        .bind(&self.blood_products_required)
        .bind(&self.proforma_header_department)
        .bind(&self.proforma_header_registration_date)
        .bind(&self.proforma_header_pre_op_diagnosis)
        .bind(self.prev_anaes_anaesthetic_difficulty)
        .bind(self.prev_anaes_abnormal_reaction)
        .bind(self.prev_anaes_ponv)
        .bind(self.prev_anaes_malignant_hyperpyrexia)
        .bind(self.prev_anaes_difficult_intubation)
        .bind(self.prev_anaes_difficult_spinal_or_epidural)
        .bind(self.addiction_alcohol)
        .bind(self.addiction_smoking)
        .bind(self.addiction_fast_score3_or_more)
        .bind(self.addiction_betel)
        .bind(self.addiction_drugs)
        .bind(self.addiction_other)
        .bind(&self.addiction_other_details)
        .bind(self.pmh_proforma_hypertension)
        .bind(self.pmh_proforma_mi)
        .bind(self.pmh_proforma_mi_within_past6_months)
        .bind(self.pmh_proforma_angina_or_chest_pain)
        .bind(&self.pmh_proforma_angina_triggers)
        .bind(self.pmh_proforma_heart_failure)
        .bind(self.pmh_proforma_dyspnoea)
        .bind(&self.pmh_proforma_dyspnoea_subtypes)
        .bind(self.pmh_proforma_palpitation)
        .bind(self.pmh_proforma_arrhythmia)
        .bind(self.pmh_proforma_syncope_or_fainting)
        .bind(self.pmh_proforma_heart_murmur)
        .bind(self.pmh_proforma_rheumatic_fever)
        .bind(self.pmh_proforma_pacemaker)
        .bind(self.pmh_proforma_pacemaker_last_check_within6_months)
        .bind(self.pmh_proforma_implanted_icd_crtd)
        .bind(self.pmh_proforma_angioplasty)
        .bind(self.pmh_proforma_stenting)
        .bind(self.pmh_proforma_stenting_within_past6_months)
        .bind(&self.pmh_proforma_stent_type)
        .bind(self.pmh_proforma_valve_disease)
        .bind(self.pmh_proforma_cardiac_surgery)
        .bind(self.pmh_proforma_cardiac_surgery_within_past_year)
        .bind(self.pmh_proforma_peripheral_vascular_disease)
        .bind(self.pmh_proforma_ischemic_heart_disease)
        .bind(self.pmh_proforma_asthma)
        .bind(self.pmh_proforma_copd)
        .bind(self.pmh_proforma_tb)
        .bind(self.pmh_proforma_bronchiectasis)
        .bind(self.pmh_proforma_previous_hospital_admission)
        .bind(self.pmh_proforma_icu_admission)
        .bind(self.pmh_proforma_on_home_oxygen_or_nebulizers)
        .bind(self.pmh_proforma_uses_inhaler_daily_or_more)
        .bind(self.pmh_proforma_flu_cough_sputum)
        .bind(self.pmh_proforma_haemoptysis)
        .bind(self.pmh_proforma_sleep_apnoea)
        .bind(self.pmh_proforma_sleep_apnoea_using_cpap)
        .bind(&self.pmh_proforma_stop_bang_risk)
        .bind(self.pmh_proforma_other_respiratory_disease)
        .bind(self.pmh_proforma_diabetes_mellitus)
        .bind(self.pmh_proforma_diabetes_diet_controlled)
        .bind(self.pmh_proforma_diabetes_drug_controlled)
        .bind(self.pmh_proforma_diabetes_insulin_controlled)
        .bind(self.pmh_proforma_diabetes_hba1c_over69)
        .bind(self.pmh_proforma_hypothyroid)
        .bind(self.pmh_proforma_hyperthyroid)
        .bind(self.pmh_proforma_stroke_or_tia)
        .bind(self.pmh_proforma_stroke_within3_months)
        .bind(&self.pmh_proforma_stroke_residual_disability)
        .bind(self.pmh_proforma_epilepsy_or_seizures)
        .bind(&self.pmh_proforma_epilepsy_control)
        .bind(self.pmh_proforma_ms)
        .bind(self.pmh_proforma_muscular_dystrophy)
        .bind(self.pmh_proforma_other_neurological_disease)
        .bind(&self.pmh_proforma_other_neurological_disease_details)
        .bind(self.pmh_proforma_dementia)
        .bind(self.pmh_proforma_creutzfeldt_jakob_disease)
        .bind(self.pmh_proforma_growth_hormone_or_gonadotrophin)
        .bind(self.pmh_proforma_brain_or_spinal_cord_surgery)
        .bind(self.pmh_proforma_four_at_score)
        .bind(self.pmh_proforma_complex_needs)
        .bind(self.pmh_proforma_renal_impairment)
        .bind(self.pmh_proforma_ckd_stage3)
        .bind(self.pmh_proforma_ckd_stage4_or_hemodialysis)
        .bind(self.pmh_proforma_liver_disease)
        .bind(self.pmh_proforma_clotting_disorders_haemophilia)
        .bind(self.pmh_proforma_easy_bruising_prolonged_bleeding)
        .bind(self.pmh_proforma_dvt_or_pe)
        .bind(self.pmh_proforma_dvt_or_pe_within_past3_months)
        .bind(self.pmh_proforma_gord)
        .bind(self.pmh_proforma_any_other_disease)
        .bind(self.pmh_proforma_chronic_pain)
        .bind(self.pmh_proforma_duke_activity_status_index)
        .bind(self.pmh_proforma_mets_score)
        .bind(&self.pmh_proforma_ongoing_medications)
        .bind(self.pmh_proforma_cortisone_prednisone_steroid)
        .bind(self.pmh_proforma_blood_transfusion_history)
        .bind(self.pmh_proforma_chemotherapy_drugs)
        .bind(self.pmh_proforma_radiotherapy)
        .bind(self.airway_exam_proforma_mouth_opening)
        .bind(self.airway_exam_proforma_loose_teeth)
        .bind(self.airway_exam_proforma_denture_missing)
        .bind(&self.airway_exam_proforma_mp_grade)
        .bind(self.airway_exam_proforma_micrognathia)
        .bind(self.airway_exam_proforma_tm_distance_over65)
        .bind(self.airway_exam_proforma_mo_distance)
        .bind(self.airway_exam_proforma_tm_joint)
        .bind(self.airway_exam_proforma_short_neck_rom)
        .bind(self.airway_exam_proforma_difficult_airway)
        .bind(self.airway_exam_proforma_obesity_scoring)
        .bind(self.airway_exam_proforma_spine_back)
        .bind(self.airway_exam_proforma_scoliosis)
        .bind(self.airway_exam_proforma_vitals_examination)
        .bind(self.vitals_proforma_height_cm)
        .bind(self.vitals_proforma_weight_kg)
        .bind(self.vitals_proforma_hr)
        .bind(&self.vitals_proforma_bp)
        .bind(self.vitals_proforma_resp_rate)
        .bind(self.vitals_proforma_spo2)
        .bind(self.vitals_proforma_temp)
        .bind(self.vitals_proforma_bmi)
        .bind(self.gen_exam_proforma_pallor)
        .bind(self.gen_exam_proforma_icterus)
        .bind(self.gen_exam_proforma_cyanosis)
        .bind(self.gen_exam_proforma_clubbing)
        .bind(self.gen_exam_proforma_koilonychia)
        .bind(self.gen_exam_proforma_lymphadenopathy)
        .bind(self.gen_exam_proforma_edema)
        .bind(self.gen_exam_proforma_jvp)
        .bind(&self.invest_proforma_blood_group_haemoglobin)
        .bind(&self.invest_proforma_differential_n)
        .bind(&self.invest_proforma_differential_l)
        .bind(&self.invest_proforma_differential_e)
        .bind(&self.invest_proforma_differential_m)
        .bind(&self.invest_proforma_differential_b)
        .bind(&self.invest_proforma_absolute)
        .bind(&self.invest_proforma_nc)
        .bind(&self.invest_proforma_tlc)
        .bind(&self.invest_proforma_tpc)
        .bind(&self.invest_proforma_esr)
        .bind(&self.invest_proforma_crp)
        .bind(&self.invest_proforma_pcv)
        .bind(&self.invest_proforma_latex_rast)
        .bind(&self.invest_proforma_fbs)
        .bind(&self.invest_proforma_ppbs)
        .bind(&self.invest_proforma_hba1c)
        .bind(&self.invest_proforma_na)
        .bind(&self.invest_proforma_k)
        .bind(&self.invest_proforma_urea)
        .bind(&self.invest_proforma_creatinine)
        .bind(&self.invest_proforma_bilirubin_total)
        .bind(&self.invest_proforma_bilirubin_direct)
        .bind(&self.invest_proforma_alk_phosphatase)
        .bind(&self.invest_proforma_sgpt_alt)
        .bind(&self.invest_proforma_sgot_ast)
        .bind(&self.invest_proforma_bt)
        .bind(&self.invest_proforma_ct)
        .bind(&self.invest_proforma_pt)
        .bind(&self.invest_proforma_aptt)
        .bind(&self.invest_proforma_inr)
        .bind(&self.invest_proforma_ft3)
        .bind(&self.invest_proforma_ft4)
        .bind(&self.invest_proforma_tsh)
        .bind(&self.invest_proforma_ecg)
        .bind(&self.invest_proforma_chest_xray)
        .bind(&self.invest_proforma_pft)
        .bind(&self.invest_proforma_abg)
        .bind(&self.invest_proforma_two_d_echo)
        .bind(self.invest_proforma_lvef_percent)
        .bind(&self.invest_proforma_tmt)
        .bind(&self.invest_proforma_ct_scan)
        .bind(&self.invest_proforma_mri)
        .bind(self.risk_factors_cardiac)
        .bind(self.risk_factors_respiratory)
        .bind(self.risk_factors_diabetes)
        .bind(self.risk_factors_insulin)
        .bind(self.risk_factors_bmi_over40)
        .bind(self.risk_factors_anticoagulants)
        .bind(self.risk_factors_allergies)
        .bind(self.risk_factors_antiplatelets)
        .bind(self.risk_factors_egfr_under30)
        .bind(self.risk_factors_egfr30_to60)
        .bind(self.risk_factors_age_over70)
        .bind(self.risk_factors_pvd)
        .bind(self.risk_factors_liver_disease)
        .bind(self.risk_factors_vte_risk)
        .bind(self.risk_factors_complex_needs)
        .bind(self.risk_factors_anaemia)
        .bind(self.risk_factors_neuromuscular_disorders)
        .bind(self.risk_factors_others)
        .bind(&self.risk_factors_others_details)
        .bind(&self.anaes_plan_proforma_anaesthetic_concerns)
        .bind(self.anaes_plan_proforma_plan_tiva)
        .bind(self.anaes_plan_proforma_plan_ra)
        .bind(self.anaes_plan_proforma_plan_other)
        .bind(&self.anaes_plan_proforma_plan_other_details)
        .bind(&self.anaes_plan_proforma_list_for_ot_defer_not_fit)
        .bind(&self.anaes_plan_proforma_nil_orally_after)
        .bind(self.anaes_plan_proforma_informed_written_consent)
        .bind(self.anaes_plan_proforma_risks_benefits_alternatives_discussed)
        .bind(&self.anaes_plan_proforma_arrange_units_of_blood)
        .bind(self.anaes_plan_proforma_arrange_post_op_icu)
        .bind(self.anaes_plan_proforma_backup)
        .bind(&self.anaes_plan_proforma_do_investigations)
        .bind(&self.anaes_plan_proforma_do_special_orders)
        .bind(self.anaes_plan_proforma_reviewed_high_risk_anaesthesia)
        .bind(self.anaes_plan_proforma_reviewed_consent)
        .bind(&self.anaes_plan_proforma_consultant_anaesthesiologist_name)
        .bind(&self.anaes_plan_proforma_consultant_anaesthesiologist_signature)
        .bind(&self.previous_anaesthetic_issues)
        .bind(&self.previous_anaesthetic_issues_details)
        .bind(&self.family_history_anaesthetic_complications)
        .bind(&self.family_history_anaesthetic_complications_details)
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
            "UPDATE pre_anaesthesia_assessments SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, assessment_date = $6, assessment_time = $7, \
            planned_procedure = $8, surgical_specialty = $9, urgency = $10, laterality = \
            $11, surgical_severity = $12, anticipated_blood_loss_ml = $13, \
            anticipated_duration_minutes = $14, consultant_surgeon = $15, planned_date = \
            $16, systolic_bp = $17, diastolic_bp = $18, heart_rate = $19, \
            respiratory_rate = $20, spo2_percent = $21, temperature_celsius = $22, \
            capillary_refill_seconds = $23, pain_score_0_10 = $24, on_room_air = $25, \
            supplemental_oxygen_litres = $26, mallampati_class = $27, \
            thyromental_distance_cm = $28, mouth_opening_cm = $29, inter_incisor_gap_cm \
            = $30, neck_rom = $31, cervical_spine_stability = $32, dentition = $33, \
            beard = $34, upper_lip_bite_test = $35, prior_difficult_intubation = $36, \
            stopbang_snoring = $37, stopbang_tired = $38, stopbang_observed_apnoea = \
            $39, stopbang_pressure = $40, stopbang_bmi_gt35 = $41, stopbang_age_gt50 = \
            $42, stopbang_neck_gt40 = $43, stopbang_male = $44, airway_notes = $45, \
            heart_rhythm = $46, murmur_present = $47, murmur_description = $48, \
            peripheral_pulses = $49, jvp_raised = $50, peripheral_oedema = $51, \
            ecg_performed = $52, ecg_rhythm = $53, ecg_rate_bpm = $54, ecg_axis = $55, \
            ecg_ischaemic_changes = $56, ecg_notes = $57, echo_performed = $58, \
            echo_ef_percent = $59, echo_notes = $60, history_ihd = $61, history_chf = \
            $62, history_stroke_tia = $63, recent_mi_within_3_months = $64, \
            pacemaker_or_icd = $65, severe_valve_dysfunction = $66, active_angina = $67, \
            breath_sounds = $68, wheeze = $69, crackles = $70, crepitations = $71, \
            chest_wall_deformity = $72, asthma = $73, copd = $74, cxr_performed = $75, \
            cxr_findings = $76, pft_performed = $77, pft_fev1_percent_predicted = $78, \
            pft_fev1_fvc_ratio = $79, smoking_status = $80, pack_years = $81, \
            covid_history = $82, days_since_covid = $83, covid_unresolved_symptoms = \
            $84, gcs_total = $85, gcs_eye = $86, gcs_verbal = $87, gcs_motor = $88, \
            cognition_tool = $89, cognition_score = $90, cognitive_impairment = $91, \
            capacity_concern = $92, cranial_nerves_notes = $93, motor_power = $94, \
            sensory_notes = $95, reflexes = $96, recent_stroke_tia = $97, \
            days_since_stroke_tia = $98, seizure_disorder = $99, creatinine_umol_l = \
            $100, egfr_ml_min_1_73m2 = $101, urea_mmol_l = $102, potassium_mmol_l = \
            $103, sodium_mmol_l = $104, dialysis_status = $105, ckd_stage = $106, \
            bilirubin_umol_l = $107, alt_u_l = $108, ast_u_l = $109, alp_u_l = $110, \
            albumin_g_l = $111, chronic_liver_disease = $112, child_pugh_class = $113, \
            hb_g_l = $114, wcc_10_9_l = $115, platelets_10_9_l = $116, mcv_fl = $117, \
            ferritin_ug_l = $118, transferrin_saturation_percent = $119, inr = $120, \
            aptt_seconds = $121, fibrinogen_g_l = $122, on_anticoagulant = $123, \
            anticoagulant_type = $124, anticoagulant_hold_plan = $125, group_and_save = \
            $126, crossmatch_units = $127, last_transfusion_date = $128, \
            anaemia_severity = $129, diabetes_type = $130, diabetes_on_insulin = $131, \
            hba1c_mmol_mol = $132, fasting_glucose_mmol_l = $133, random_glucose_mmol_l \
            = $134, diabetes_control = $135, diabetes_complications = $136, \
            thyroid_status = $137, tsh_mu_l = $138, adrenal_status = $139, \
            on_long_term_steroids = $140, steroid_dose_mg = $141, steroid_cover_plan = \
            $142, abdominal_exam = $143, abdominal_notes = $144, reflux_symptoms = $145, \
            hiatus_hernia = $146, previous_gastric_surgery = $147, ng_tube = $148, stoma \
            = $149, fasting_confirmed = $150, last_solid_food_at = $151, \
            last_clear_fluid_at = $152, rapid_sequence_induction_needed = $153, \
            spine_exam = $154, spine_notes = $155, neuraxial_suitable = $156, \
            joint_rom_hip = $157, joint_rom_shoulder = $158, joint_rom_neck = $159, \
            skin_iv_access = $160, skin_block_site = $161, pressure_ulcer_risk = $162, \
            name = $163, dose = $164, route = $165, frequency = $166, indication = $167, \
            class = $168, perioperative_action = $169, perioperative_notes = $170, \
            last_dose_at = $171, allergen = $172, category = $173, reaction_type = $174, \
            reaction_severity = $175, reaction_notes = $176, verified = $177, \
            mets_estimate = $178, dasi_score = $179, ecog_performance_status = $180, \
            clinical_frailty_scale = $181, six_minute_walk_metres = $182, \
            sts_one_minute_reps = $183, tug_seconds = $184, cpet_performed = $185, \
            cpet_vo2_peak_ml_kg_min = $186, cpet_anaerobic_threshold_ml_kg_min = $187, \
            cpet_notes = $188, malnutrition_risk = $189, unintentional_weight_loss_kg = \
            $190, technique = $191, airway_plan = $192, rsi_planned = $193, \
            monitoring_level = $194, analgesia_plan = $195, regional_block_planned = \
            $196, dvt_prophylaxis = $197, antibiotic_prophylaxis = $198, \
            post_op_disposition = $199, anticipated_length_of_stay_days = $200, \
            special_equipment = $201, blood_products_required = $202, \
            proforma_header_department = $203, proforma_header_registration_date = $204, \
            proforma_header_pre_op_diagnosis = $205, prev_anaes_anaesthetic_difficulty = \
            $206, prev_anaes_abnormal_reaction = $207, prev_anaes_ponv = $208, \
            prev_anaes_malignant_hyperpyrexia = $209, prev_anaes_difficult_intubation = \
            $210, prev_anaes_difficult_spinal_or_epidural = $211, addiction_alcohol = \
            $212, addiction_smoking = $213, addiction_fast_score3_or_more = $214, \
            addiction_betel = $215, addiction_drugs = $216, addiction_other = $217, \
            addiction_other_details = $218, pmh_proforma_hypertension = $219, \
            pmh_proforma_mi = $220, pmh_proforma_mi_within_past6_months = $221, \
            pmh_proforma_angina_or_chest_pain = $222, pmh_proforma_angina_triggers = \
            $223, pmh_proforma_heart_failure = $224, pmh_proforma_dyspnoea = $225, \
            pmh_proforma_dyspnoea_subtypes = $226, pmh_proforma_palpitation = $227, \
            pmh_proforma_arrhythmia = $228, pmh_proforma_syncope_or_fainting = $229, \
            pmh_proforma_heart_murmur = $230, pmh_proforma_rheumatic_fever = $231, \
            pmh_proforma_pacemaker = $232, \
            pmh_proforma_pacemaker_last_check_within6_months = $233, \
            pmh_proforma_implanted_icd_crtd = $234, pmh_proforma_angioplasty = $235, \
            pmh_proforma_stenting = $236, pmh_proforma_stenting_within_past6_months = \
            $237, pmh_proforma_stent_type = $238, pmh_proforma_valve_disease = $239, \
            pmh_proforma_cardiac_surgery = $240, \
            pmh_proforma_cardiac_surgery_within_past_year = $241, \
            pmh_proforma_peripheral_vascular_disease = $242, \
            pmh_proforma_ischemic_heart_disease = $243, pmh_proforma_asthma = $244, \
            pmh_proforma_copd = $245, pmh_proforma_tb = $246, \
            pmh_proforma_bronchiectasis = $247, pmh_proforma_previous_hospital_admission \
            = $248, pmh_proforma_icu_admission = $249, \
            pmh_proforma_on_home_oxygen_or_nebulizers = $250, \
            pmh_proforma_uses_inhaler_daily_or_more = $251, \
            pmh_proforma_flu_cough_sputum = $252, pmh_proforma_haemoptysis = $253, \
            pmh_proforma_sleep_apnoea = $254, pmh_proforma_sleep_apnoea_using_cpap = \
            $255, pmh_proforma_stop_bang_risk = $256, \
            pmh_proforma_other_respiratory_disease = $257, \
            pmh_proforma_diabetes_mellitus = $258, pmh_proforma_diabetes_diet_controlled \
            = $259, pmh_proforma_diabetes_drug_controlled = $260, \
            pmh_proforma_diabetes_insulin_controlled = $261, \
            pmh_proforma_diabetes_hba1c_over69 = $262, pmh_proforma_hypothyroid = $263, \
            pmh_proforma_hyperthyroid = $264, pmh_proforma_stroke_or_tia = $265, \
            pmh_proforma_stroke_within3_months = $266, \
            pmh_proforma_stroke_residual_disability = $267, \
            pmh_proforma_epilepsy_or_seizures = $268, pmh_proforma_epilepsy_control = \
            $269, pmh_proforma_ms = $270, pmh_proforma_muscular_dystrophy = $271, \
            pmh_proforma_other_neurological_disease = $272, \
            pmh_proforma_other_neurological_disease_details = $273, \
            pmh_proforma_dementia = $274, pmh_proforma_creutzfeldt_jakob_disease = $275, \
            pmh_proforma_growth_hormone_or_gonadotrophin = $276, \
            pmh_proforma_brain_or_spinal_cord_surgery = $277, pmh_proforma_four_at_score \
            = $278, pmh_proforma_complex_needs = $279, pmh_proforma_renal_impairment = \
            $280, pmh_proforma_ckd_stage3 = $281, \
            pmh_proforma_ckd_stage4_or_hemodialysis = $282, pmh_proforma_liver_disease = \
            $283, pmh_proforma_clotting_disorders_haemophilia = $284, \
            pmh_proforma_easy_bruising_prolonged_bleeding = $285, pmh_proforma_dvt_or_pe \
            = $286, pmh_proforma_dvt_or_pe_within_past3_months = $287, pmh_proforma_gord \
            = $288, pmh_proforma_any_other_disease = $289, pmh_proforma_chronic_pain = \
            $290, pmh_proforma_duke_activity_status_index = $291, \
            pmh_proforma_mets_score = $292, pmh_proforma_ongoing_medications = $293, \
            pmh_proforma_cortisone_prednisone_steroid = $294, \
            pmh_proforma_blood_transfusion_history = $295, \
            pmh_proforma_chemotherapy_drugs = $296, pmh_proforma_radiotherapy = $297, \
            airway_exam_proforma_mouth_opening = $298, airway_exam_proforma_loose_teeth \
            = $299, airway_exam_proforma_denture_missing = $300, \
            airway_exam_proforma_mp_grade = $301, airway_exam_proforma_micrognathia = \
            $302, airway_exam_proforma_tm_distance_over65 = $303, \
            airway_exam_proforma_mo_distance = $304, airway_exam_proforma_tm_joint = \
            $305, airway_exam_proforma_short_neck_rom = $306, \
            airway_exam_proforma_difficult_airway = $307, \
            airway_exam_proforma_obesity_scoring = $308, airway_exam_proforma_spine_back \
            = $309, airway_exam_proforma_scoliosis = $310, \
            airway_exam_proforma_vitals_examination = $311, vitals_proforma_height_cm = \
            $312, vitals_proforma_weight_kg = $313, vitals_proforma_hr = $314, \
            vitals_proforma_bp = $315, vitals_proforma_resp_rate = $316, \
            vitals_proforma_spo2 = $317, vitals_proforma_temp = $318, \
            vitals_proforma_bmi = $319, gen_exam_proforma_pallor = $320, \
            gen_exam_proforma_icterus = $321, gen_exam_proforma_cyanosis = $322, \
            gen_exam_proforma_clubbing = $323, gen_exam_proforma_koilonychia = $324, \
            gen_exam_proforma_lymphadenopathy = $325, gen_exam_proforma_edema = $326, \
            gen_exam_proforma_jvp = $327, invest_proforma_blood_group_haemoglobin = \
            $328, invest_proforma_differential_n = $329, invest_proforma_differential_l \
            = $330, invest_proforma_differential_e = $331, \
            invest_proforma_differential_m = $332, invest_proforma_differential_b = \
            $333, invest_proforma_absolute = $334, invest_proforma_nc = $335, \
            invest_proforma_tlc = $336, invest_proforma_tpc = $337, invest_proforma_esr \
            = $338, invest_proforma_crp = $339, invest_proforma_pcv = $340, \
            invest_proforma_latex_rast = $341, invest_proforma_fbs = $342, \
            invest_proforma_ppbs = $343, invest_proforma_hba1c = $344, \
            invest_proforma_na = $345, invest_proforma_k = $346, invest_proforma_urea = \
            $347, invest_proforma_creatinine = $348, invest_proforma_bilirubin_total = \
            $349, invest_proforma_bilirubin_direct = $350, \
            invest_proforma_alk_phosphatase = $351, invest_proforma_sgpt_alt = $352, \
            invest_proforma_sgot_ast = $353, invest_proforma_bt = $354, \
            invest_proforma_ct = $355, invest_proforma_pt = $356, invest_proforma_aptt = \
            $357, invest_proforma_inr = $358, invest_proforma_ft3 = $359, \
            invest_proforma_ft4 = $360, invest_proforma_tsh = $361, invest_proforma_ecg \
            = $362, invest_proforma_chest_xray = $363, invest_proforma_pft = $364, \
            invest_proforma_abg = $365, invest_proforma_two_d_echo = $366, \
            invest_proforma_lvef_percent = $367, invest_proforma_tmt = $368, \
            invest_proforma_ct_scan = $369, invest_proforma_mri = $370, \
            risk_factors_cardiac = $371, risk_factors_respiratory = $372, \
            risk_factors_diabetes = $373, risk_factors_insulin = $374, \
            risk_factors_bmi_over40 = $375, risk_factors_anticoagulants = $376, \
            risk_factors_allergies = $377, risk_factors_antiplatelets = $378, \
            risk_factors_egfr_under30 = $379, risk_factors_egfr30_to60 = $380, \
            risk_factors_age_over70 = $381, risk_factors_pvd = $382, \
            risk_factors_liver_disease = $383, risk_factors_vte_risk = $384, \
            risk_factors_complex_needs = $385, risk_factors_anaemia = $386, \
            risk_factors_neuromuscular_disorders = $387, risk_factors_others = $388, \
            risk_factors_others_details = $389, anaes_plan_proforma_anaesthetic_concerns \
            = $390, anaes_plan_proforma_plan_tiva = $391, anaes_plan_proforma_plan_ra = \
            $392, anaes_plan_proforma_plan_other = $393, \
            anaes_plan_proforma_plan_other_details = $394, \
            anaes_plan_proforma_list_for_ot_defer_not_fit = $395, \
            anaes_plan_proforma_nil_orally_after = $396, \
            anaes_plan_proforma_informed_written_consent = $397, \
            anaes_plan_proforma_risks_benefits_alternatives_discussed = $398, \
            anaes_plan_proforma_arrange_units_of_blood = $399, \
            anaes_plan_proforma_arrange_post_op_icu = $400, anaes_plan_proforma_backup = \
            $401, anaes_plan_proforma_do_investigations = $402, \
            anaes_plan_proforma_do_special_orders = $403, \
            anaes_plan_proforma_reviewed_high_risk_anaesthesia = $404, \
            anaes_plan_proforma_reviewed_consent = $405, \
            anaes_plan_proforma_consultant_anaesthesiologist_name = $406, \
            anaes_plan_proforma_consultant_anaesthesiologist_signature = $407, \
            previous_anaesthetic_issues = COALESCE($408, previous_anaesthetic_issues), \
            previous_anaesthetic_issues_details = COALESCE($409, \
            previous_anaesthetic_issues_details), \
            family_history_anaesthetic_complications = COALESCE($410, \
            family_history_anaesthetic_complications), \
            family_history_anaesthetic_complications_details = COALESCE($411, \
            family_history_anaesthetic_complications_details), updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($412::timestamptz IS NULL OR updated_at = $412) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.planned_procedure)
        .bind(&self.surgical_specialty)
        .bind(&self.urgency)
        .bind(&self.laterality)
        .bind(&self.surgical_severity)
        .bind(self.anticipated_blood_loss_ml)
        .bind(self.anticipated_duration_minutes)
        .bind(&self.consultant_surgeon)
        .bind(self.planned_date)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.heart_rate)
        .bind(self.respiratory_rate)
        .bind(self.spo2_percent)
        .bind(self.temperature_celsius)
        .bind(self.capillary_refill_seconds)
        .bind(self.pain_score_0_10)
        .bind(&self.on_room_air)
        .bind(self.supplemental_oxygen_litres)
        .bind(&self.mallampati_class)
        .bind(self.thyromental_distance_cm)
        .bind(self.mouth_opening_cm)
        .bind(self.inter_incisor_gap_cm)
        .bind(&self.neck_rom)
        .bind(&self.cervical_spine_stability)
        .bind(&self.dentition)
        .bind(&self.beard)
        .bind(&self.upper_lip_bite_test)
        .bind(&self.prior_difficult_intubation)
        .bind(&self.stopbang_snoring)
        .bind(&self.stopbang_tired)
        .bind(&self.stopbang_observed_apnoea)
        .bind(&self.stopbang_pressure)
        .bind(&self.stopbang_bmi_gt35)
        .bind(&self.stopbang_age_gt50)
        .bind(&self.stopbang_neck_gt40)
        .bind(&self.stopbang_male)
        .bind(&self.airway_notes)
        .bind(&self.heart_rhythm)
        .bind(&self.murmur_present)
        .bind(&self.murmur_description)
        .bind(&self.peripheral_pulses)
        .bind(&self.jvp_raised)
        .bind(&self.peripheral_oedema)
        .bind(&self.ecg_performed)
        .bind(&self.ecg_rhythm)
        .bind(self.ecg_rate_bpm)
        .bind(&self.ecg_axis)
        .bind(&self.ecg_ischaemic_changes)
        .bind(&self.ecg_notes)
        .bind(&self.echo_performed)
        .bind(self.echo_ef_percent)
        .bind(&self.echo_notes)
        .bind(&self.history_ihd)
        .bind(&self.history_chf)
        .bind(&self.history_stroke_tia)
        .bind(&self.recent_mi_within_3_months)
        .bind(&self.pacemaker_or_icd)
        .bind(&self.severe_valve_dysfunction)
        .bind(&self.active_angina)
        .bind(&self.breath_sounds)
        .bind(&self.wheeze)
        .bind(&self.crackles)
        .bind(&self.crepitations)
        .bind(&self.chest_wall_deformity)
        .bind(&self.asthma)
        .bind(&self.copd)
        .bind(&self.cxr_performed)
        .bind(&self.cxr_findings)
        .bind(&self.pft_performed)
        .bind(self.pft_fev1_percent_predicted)
        .bind(self.pft_fev1_fvc_ratio)
        .bind(&self.smoking_status)
        .bind(self.pack_years)
        .bind(&self.covid_history)
        .bind(self.days_since_covid)
        .bind(&self.covid_unresolved_symptoms)
        .bind(self.gcs_total)
        .bind(self.gcs_eye)
        .bind(self.gcs_verbal)
        .bind(self.gcs_motor)
        .bind(&self.cognition_tool)
        .bind(self.cognition_score)
        .bind(&self.cognitive_impairment)
        .bind(&self.capacity_concern)
        .bind(&self.cranial_nerves_notes)
        .bind(&self.motor_power)
        .bind(&self.sensory_notes)
        .bind(&self.reflexes)
        .bind(&self.recent_stroke_tia)
        .bind(self.days_since_stroke_tia)
        .bind(&self.seizure_disorder)
        .bind(self.creatinine_umol_l)
        .bind(self.egfr_ml_min_1_73m2)
        .bind(self.urea_mmol_l)
        .bind(self.potassium_mmol_l)
        .bind(self.sodium_mmol_l)
        .bind(&self.dialysis_status)
        .bind(&self.ckd_stage)
        .bind(self.bilirubin_umol_l)
        .bind(self.alt_u_l)
        .bind(self.ast_u_l)
        .bind(self.alp_u_l)
        .bind(self.albumin_g_l)
        .bind(&self.chronic_liver_disease)
        .bind(&self.child_pugh_class)
        .bind(self.hb_g_l)
        .bind(self.wcc_10_9_l)
        .bind(self.platelets_10_9_l)
        .bind(self.mcv_fl)
        .bind(self.ferritin_ug_l)
        .bind(self.transferrin_saturation_percent)
        .bind(self.inr)
        .bind(self.aptt_seconds)
        .bind(self.fibrinogen_g_l)
        .bind(&self.on_anticoagulant)
        .bind(&self.anticoagulant_type)
        .bind(&self.anticoagulant_hold_plan)
        .bind(&self.group_and_save)
        .bind(self.crossmatch_units)
        .bind(self.last_transfusion_date)
        .bind(&self.anaemia_severity)
        .bind(&self.diabetes_type)
        .bind(&self.diabetes_on_insulin)
        .bind(self.hba1c_mmol_mol)
        .bind(self.fasting_glucose_mmol_l)
        .bind(self.random_glucose_mmol_l)
        .bind(&self.diabetes_control)
        .bind(&self.diabetes_complications)
        .bind(&self.thyroid_status)
        .bind(self.tsh_mu_l)
        .bind(&self.adrenal_status)
        .bind(&self.on_long_term_steroids)
        .bind(self.steroid_dose_mg)
        .bind(&self.steroid_cover_plan)
        .bind(&self.abdominal_exam)
        .bind(&self.abdominal_notes)
        .bind(&self.reflux_symptoms)
        .bind(&self.hiatus_hernia)
        .bind(&self.previous_gastric_surgery)
        .bind(&self.ng_tube)
        .bind(&self.stoma)
        .bind(&self.fasting_confirmed)
        .bind(self.last_solid_food_at)
        .bind(self.last_clear_fluid_at)
        .bind(&self.rapid_sequence_induction_needed)
        .bind(&self.spine_exam)
        .bind(&self.spine_notes)
        .bind(&self.neuraxial_suitable)
        .bind(&self.joint_rom_hip)
        .bind(&self.joint_rom_shoulder)
        .bind(&self.joint_rom_neck)
        .bind(&self.skin_iv_access)
        .bind(&self.skin_block_site)
        .bind(&self.pressure_ulcer_risk)
        .bind(&self.name)
        .bind(&self.dose)
        .bind(&self.route)
        .bind(&self.frequency)
        .bind(&self.indication)
        .bind(&self.class)
        .bind(&self.perioperative_action)
        .bind(&self.perioperative_notes)
        .bind(self.last_dose_at)
        .bind(&self.allergen)
        .bind(&self.category)
        .bind(&self.reaction_type)
        .bind(&self.reaction_severity)
        .bind(&self.reaction_notes)
        .bind(&self.verified)
        .bind(self.mets_estimate)
        .bind(self.dasi_score)
        .bind(self.ecog_performance_status)
        .bind(self.clinical_frailty_scale)
        .bind(self.six_minute_walk_metres)
        .bind(self.sts_one_minute_reps)
        .bind(self.tug_seconds)
        .bind(&self.cpet_performed)
        .bind(self.cpet_vo2_peak_ml_kg_min)
        .bind(self.cpet_anaerobic_threshold_ml_kg_min)
        .bind(&self.cpet_notes)
        .bind(&self.malnutrition_risk)
        .bind(self.unintentional_weight_loss_kg)
        .bind(&self.technique)
        .bind(&self.airway_plan)
        .bind(&self.rsi_planned)
        .bind(&self.monitoring_level)
        .bind(&self.analgesia_plan)
        .bind(&self.regional_block_planned)
        .bind(&self.dvt_prophylaxis)
        .bind(&self.antibiotic_prophylaxis)
        .bind(&self.post_op_disposition)
        .bind(self.anticipated_length_of_stay_days)
        .bind(&self.special_equipment)
        .bind(&self.blood_products_required)
        .bind(&self.proforma_header_department)
        .bind(&self.proforma_header_registration_date)
        .bind(&self.proforma_header_pre_op_diagnosis)
        .bind(self.prev_anaes_anaesthetic_difficulty)
        .bind(self.prev_anaes_abnormal_reaction)
        .bind(self.prev_anaes_ponv)
        .bind(self.prev_anaes_malignant_hyperpyrexia)
        .bind(self.prev_anaes_difficult_intubation)
        .bind(self.prev_anaes_difficult_spinal_or_epidural)
        .bind(self.addiction_alcohol)
        .bind(self.addiction_smoking)
        .bind(self.addiction_fast_score3_or_more)
        .bind(self.addiction_betel)
        .bind(self.addiction_drugs)
        .bind(self.addiction_other)
        .bind(&self.addiction_other_details)
        .bind(self.pmh_proforma_hypertension)
        .bind(self.pmh_proforma_mi)
        .bind(self.pmh_proforma_mi_within_past6_months)
        .bind(self.pmh_proforma_angina_or_chest_pain)
        .bind(&self.pmh_proforma_angina_triggers)
        .bind(self.pmh_proforma_heart_failure)
        .bind(self.pmh_proforma_dyspnoea)
        .bind(&self.pmh_proforma_dyspnoea_subtypes)
        .bind(self.pmh_proforma_palpitation)
        .bind(self.pmh_proforma_arrhythmia)
        .bind(self.pmh_proforma_syncope_or_fainting)
        .bind(self.pmh_proforma_heart_murmur)
        .bind(self.pmh_proforma_rheumatic_fever)
        .bind(self.pmh_proforma_pacemaker)
        .bind(self.pmh_proforma_pacemaker_last_check_within6_months)
        .bind(self.pmh_proforma_implanted_icd_crtd)
        .bind(self.pmh_proforma_angioplasty)
        .bind(self.pmh_proforma_stenting)
        .bind(self.pmh_proforma_stenting_within_past6_months)
        .bind(&self.pmh_proforma_stent_type)
        .bind(self.pmh_proforma_valve_disease)
        .bind(self.pmh_proforma_cardiac_surgery)
        .bind(self.pmh_proforma_cardiac_surgery_within_past_year)
        .bind(self.pmh_proforma_peripheral_vascular_disease)
        .bind(self.pmh_proforma_ischemic_heart_disease)
        .bind(self.pmh_proforma_asthma)
        .bind(self.pmh_proforma_copd)
        .bind(self.pmh_proforma_tb)
        .bind(self.pmh_proforma_bronchiectasis)
        .bind(self.pmh_proforma_previous_hospital_admission)
        .bind(self.pmh_proforma_icu_admission)
        .bind(self.pmh_proforma_on_home_oxygen_or_nebulizers)
        .bind(self.pmh_proforma_uses_inhaler_daily_or_more)
        .bind(self.pmh_proforma_flu_cough_sputum)
        .bind(self.pmh_proforma_haemoptysis)
        .bind(self.pmh_proforma_sleep_apnoea)
        .bind(self.pmh_proforma_sleep_apnoea_using_cpap)
        .bind(&self.pmh_proforma_stop_bang_risk)
        .bind(self.pmh_proforma_other_respiratory_disease)
        .bind(self.pmh_proforma_diabetes_mellitus)
        .bind(self.pmh_proforma_diabetes_diet_controlled)
        .bind(self.pmh_proforma_diabetes_drug_controlled)
        .bind(self.pmh_proforma_diabetes_insulin_controlled)
        .bind(self.pmh_proforma_diabetes_hba1c_over69)
        .bind(self.pmh_proforma_hypothyroid)
        .bind(self.pmh_proforma_hyperthyroid)
        .bind(self.pmh_proforma_stroke_or_tia)
        .bind(self.pmh_proforma_stroke_within3_months)
        .bind(&self.pmh_proforma_stroke_residual_disability)
        .bind(self.pmh_proforma_epilepsy_or_seizures)
        .bind(&self.pmh_proforma_epilepsy_control)
        .bind(self.pmh_proforma_ms)
        .bind(self.pmh_proforma_muscular_dystrophy)
        .bind(self.pmh_proforma_other_neurological_disease)
        .bind(&self.pmh_proforma_other_neurological_disease_details)
        .bind(self.pmh_proforma_dementia)
        .bind(self.pmh_proforma_creutzfeldt_jakob_disease)
        .bind(self.pmh_proforma_growth_hormone_or_gonadotrophin)
        .bind(self.pmh_proforma_brain_or_spinal_cord_surgery)
        .bind(self.pmh_proforma_four_at_score)
        .bind(self.pmh_proforma_complex_needs)
        .bind(self.pmh_proforma_renal_impairment)
        .bind(self.pmh_proforma_ckd_stage3)
        .bind(self.pmh_proforma_ckd_stage4_or_hemodialysis)
        .bind(self.pmh_proforma_liver_disease)
        .bind(self.pmh_proforma_clotting_disorders_haemophilia)
        .bind(self.pmh_proforma_easy_bruising_prolonged_bleeding)
        .bind(self.pmh_proforma_dvt_or_pe)
        .bind(self.pmh_proforma_dvt_or_pe_within_past3_months)
        .bind(self.pmh_proforma_gord)
        .bind(self.pmh_proforma_any_other_disease)
        .bind(self.pmh_proforma_chronic_pain)
        .bind(self.pmh_proforma_duke_activity_status_index)
        .bind(self.pmh_proforma_mets_score)
        .bind(&self.pmh_proforma_ongoing_medications)
        .bind(self.pmh_proforma_cortisone_prednisone_steroid)
        .bind(self.pmh_proforma_blood_transfusion_history)
        .bind(self.pmh_proforma_chemotherapy_drugs)
        .bind(self.pmh_proforma_radiotherapy)
        .bind(self.airway_exam_proforma_mouth_opening)
        .bind(self.airway_exam_proforma_loose_teeth)
        .bind(self.airway_exam_proforma_denture_missing)
        .bind(&self.airway_exam_proforma_mp_grade)
        .bind(self.airway_exam_proforma_micrognathia)
        .bind(self.airway_exam_proforma_tm_distance_over65)
        .bind(self.airway_exam_proforma_mo_distance)
        .bind(self.airway_exam_proforma_tm_joint)
        .bind(self.airway_exam_proforma_short_neck_rom)
        .bind(self.airway_exam_proforma_difficult_airway)
        .bind(self.airway_exam_proforma_obesity_scoring)
        .bind(self.airway_exam_proforma_spine_back)
        .bind(self.airway_exam_proforma_scoliosis)
        .bind(self.airway_exam_proforma_vitals_examination)
        .bind(self.vitals_proforma_height_cm)
        .bind(self.vitals_proforma_weight_kg)
        .bind(self.vitals_proforma_hr)
        .bind(&self.vitals_proforma_bp)
        .bind(self.vitals_proforma_resp_rate)
        .bind(self.vitals_proforma_spo2)
        .bind(self.vitals_proforma_temp)
        .bind(self.vitals_proforma_bmi)
        .bind(self.gen_exam_proforma_pallor)
        .bind(self.gen_exam_proforma_icterus)
        .bind(self.gen_exam_proforma_cyanosis)
        .bind(self.gen_exam_proforma_clubbing)
        .bind(self.gen_exam_proforma_koilonychia)
        .bind(self.gen_exam_proforma_lymphadenopathy)
        .bind(self.gen_exam_proforma_edema)
        .bind(self.gen_exam_proforma_jvp)
        .bind(&self.invest_proforma_blood_group_haemoglobin)
        .bind(&self.invest_proforma_differential_n)
        .bind(&self.invest_proforma_differential_l)
        .bind(&self.invest_proforma_differential_e)
        .bind(&self.invest_proforma_differential_m)
        .bind(&self.invest_proforma_differential_b)
        .bind(&self.invest_proforma_absolute)
        .bind(&self.invest_proforma_nc)
        .bind(&self.invest_proforma_tlc)
        .bind(&self.invest_proforma_tpc)
        .bind(&self.invest_proforma_esr)
        .bind(&self.invest_proforma_crp)
        .bind(&self.invest_proforma_pcv)
        .bind(&self.invest_proforma_latex_rast)
        .bind(&self.invest_proforma_fbs)
        .bind(&self.invest_proforma_ppbs)
        .bind(&self.invest_proforma_hba1c)
        .bind(&self.invest_proforma_na)
        .bind(&self.invest_proforma_k)
        .bind(&self.invest_proforma_urea)
        .bind(&self.invest_proforma_creatinine)
        .bind(&self.invest_proforma_bilirubin_total)
        .bind(&self.invest_proforma_bilirubin_direct)
        .bind(&self.invest_proforma_alk_phosphatase)
        .bind(&self.invest_proforma_sgpt_alt)
        .bind(&self.invest_proforma_sgot_ast)
        .bind(&self.invest_proforma_bt)
        .bind(&self.invest_proforma_ct)
        .bind(&self.invest_proforma_pt)
        .bind(&self.invest_proforma_aptt)
        .bind(&self.invest_proforma_inr)
        .bind(&self.invest_proforma_ft3)
        .bind(&self.invest_proforma_ft4)
        .bind(&self.invest_proforma_tsh)
        .bind(&self.invest_proforma_ecg)
        .bind(&self.invest_proforma_chest_xray)
        .bind(&self.invest_proforma_pft)
        .bind(&self.invest_proforma_abg)
        .bind(&self.invest_proforma_two_d_echo)
        .bind(self.invest_proforma_lvef_percent)
        .bind(&self.invest_proforma_tmt)
        .bind(&self.invest_proforma_ct_scan)
        .bind(&self.invest_proforma_mri)
        .bind(self.risk_factors_cardiac)
        .bind(self.risk_factors_respiratory)
        .bind(self.risk_factors_diabetes)
        .bind(self.risk_factors_insulin)
        .bind(self.risk_factors_bmi_over40)
        .bind(self.risk_factors_anticoagulants)
        .bind(self.risk_factors_allergies)
        .bind(self.risk_factors_antiplatelets)
        .bind(self.risk_factors_egfr_under30)
        .bind(self.risk_factors_egfr30_to60)
        .bind(self.risk_factors_age_over70)
        .bind(self.risk_factors_pvd)
        .bind(self.risk_factors_liver_disease)
        .bind(self.risk_factors_vte_risk)
        .bind(self.risk_factors_complex_needs)
        .bind(self.risk_factors_anaemia)
        .bind(self.risk_factors_neuromuscular_disorders)
        .bind(self.risk_factors_others)
        .bind(&self.risk_factors_others_details)
        .bind(&self.anaes_plan_proforma_anaesthetic_concerns)
        .bind(self.anaes_plan_proforma_plan_tiva)
        .bind(self.anaes_plan_proforma_plan_ra)
        .bind(self.anaes_plan_proforma_plan_other)
        .bind(&self.anaes_plan_proforma_plan_other_details)
        .bind(&self.anaes_plan_proforma_list_for_ot_defer_not_fit)
        .bind(&self.anaes_plan_proforma_nil_orally_after)
        .bind(self.anaes_plan_proforma_informed_written_consent)
        .bind(self.anaes_plan_proforma_risks_benefits_alternatives_discussed)
        .bind(&self.anaes_plan_proforma_arrange_units_of_blood)
        .bind(self.anaes_plan_proforma_arrange_post_op_icu)
        .bind(self.anaes_plan_proforma_backup)
        .bind(&self.anaes_plan_proforma_do_investigations)
        .bind(&self.anaes_plan_proforma_do_special_orders)
        .bind(self.anaes_plan_proforma_reviewed_high_risk_anaesthesia)
        .bind(self.anaes_plan_proforma_reviewed_consent)
        .bind(&self.anaes_plan_proforma_consultant_anaesthesiologist_name)
        .bind(&self.anaes_plan_proforma_consultant_anaesthesiologist_signature)
        .bind(&self.previous_anaesthetic_issues)
        .bind(&self.previous_anaesthetic_issues_details)
        .bind(&self.family_history_anaesthetic_complications)
        .bind(&self.family_history_anaesthetic_complications_details)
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
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_time: PatchNullable<String>,
    #[serde(default)]
    pub planned_procedure: PatchValue<String>,
    #[serde(default)]
    pub surgical_specialty: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub laterality: PatchValue<String>,
    #[serde(default)]
    pub surgical_severity: PatchValue<String>,
    #[serde(default)]
    pub anticipated_blood_loss_ml: PatchNullable<i32>,
    #[serde(default)]
    pub anticipated_duration_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub consultant_surgeon: PatchValue<String>,
    #[serde(default)]
    pub planned_date: PatchNullable<Date>,
    #[serde(default)]
    pub systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub spo2_percent: PatchNullable<f64>,
    #[serde(default)]
    pub temperature_celsius: PatchNullable<f64>,
    #[serde(default)]
    pub capillary_refill_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub pain_score_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub on_room_air: PatchValue<String>,
    #[serde(default)]
    pub supplemental_oxygen_litres: PatchNullable<f64>,
    #[serde(default)]
    pub mallampati_class: PatchValue<String>,
    #[serde(default)]
    pub thyromental_distance_cm: PatchNullable<f64>,
    #[serde(default)]
    pub mouth_opening_cm: PatchNullable<f64>,
    #[serde(default)]
    pub inter_incisor_gap_cm: PatchNullable<f64>,
    #[serde(default)]
    pub neck_rom: PatchValue<String>,
    #[serde(default)]
    pub cervical_spine_stability: PatchValue<String>,
    #[serde(default)]
    pub dentition: PatchValue<String>,
    #[serde(default)]
    pub beard: PatchValue<String>,
    #[serde(default)]
    pub upper_lip_bite_test: PatchValue<String>,
    #[serde(default)]
    pub prior_difficult_intubation: PatchValue<String>,
    #[serde(default)]
    pub stopbang_snoring: PatchValue<String>,
    #[serde(default)]
    pub stopbang_tired: PatchValue<String>,
    #[serde(default)]
    pub stopbang_observed_apnoea: PatchValue<String>,
    #[serde(default)]
    pub stopbang_pressure: PatchValue<String>,
    #[serde(default)]
    pub stopbang_bmi_gt35: PatchValue<String>,
    #[serde(default)]
    pub stopbang_age_gt50: PatchValue<String>,
    #[serde(default)]
    pub stopbang_neck_gt40: PatchValue<String>,
    #[serde(default)]
    pub stopbang_male: PatchValue<String>,
    #[serde(default)]
    pub airway_notes: PatchValue<String>,
    #[serde(default)]
    pub heart_rhythm: PatchValue<String>,
    #[serde(default)]
    pub murmur_present: PatchValue<String>,
    #[serde(default)]
    pub murmur_description: PatchValue<String>,
    #[serde(default)]
    pub peripheral_pulses: PatchValue<String>,
    #[serde(default)]
    pub jvp_raised: PatchValue<String>,
    #[serde(default)]
    pub peripheral_oedema: PatchValue<String>,
    #[serde(default)]
    pub ecg_performed: PatchValue<String>,
    #[serde(default)]
    pub ecg_rhythm: PatchValue<String>,
    #[serde(default)]
    pub ecg_rate_bpm: PatchNullable<i32>,
    #[serde(default)]
    pub ecg_axis: PatchValue<String>,
    #[serde(default)]
    pub ecg_ischaemic_changes: PatchValue<String>,
    #[serde(default)]
    pub ecg_notes: PatchValue<String>,
    #[serde(default)]
    pub echo_performed: PatchValue<String>,
    #[serde(default)]
    pub echo_ef_percent: PatchNullable<i32>,
    #[serde(default)]
    pub echo_notes: PatchValue<String>,
    #[serde(default)]
    pub history_ihd: PatchValue<String>,
    #[serde(default)]
    pub history_chf: PatchValue<String>,
    #[serde(default)]
    pub history_stroke_tia: PatchValue<String>,
    #[serde(default)]
    pub recent_mi_within_3_months: PatchValue<String>,
    #[serde(default)]
    pub pacemaker_or_icd: PatchValue<String>,
    #[serde(default)]
    pub severe_valve_dysfunction: PatchValue<String>,
    #[serde(default)]
    pub active_angina: PatchValue<String>,
    #[serde(default)]
    pub breath_sounds: PatchValue<String>,
    #[serde(default)]
    pub wheeze: PatchValue<String>,
    #[serde(default)]
    pub crackles: PatchValue<String>,
    #[serde(default)]
    pub crepitations: PatchValue<String>,
    #[serde(default)]
    pub chest_wall_deformity: PatchValue<String>,
    #[serde(default)]
    pub asthma: PatchValue<String>,
    #[serde(default)]
    pub copd: PatchValue<String>,
    #[serde(default)]
    pub cxr_performed: PatchValue<String>,
    #[serde(default)]
    pub cxr_findings: PatchValue<String>,
    #[serde(default)]
    pub pft_performed: PatchValue<String>,
    #[serde(default)]
    pub pft_fev1_percent_predicted: PatchNullable<f64>,
    #[serde(default)]
    pub pft_fev1_fvc_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub pack_years: PatchNullable<f64>,
    #[serde(default)]
    pub covid_history: PatchValue<String>,
    #[serde(default)]
    pub days_since_covid: PatchNullable<i32>,
    #[serde(default)]
    pub covid_unresolved_symptoms: PatchValue<String>,
    #[serde(default)]
    pub gcs_total: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_eye: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_verbal: PatchNullable<i32>,
    #[serde(default)]
    pub gcs_motor: PatchNullable<i32>,
    #[serde(default)]
    pub cognition_tool: PatchValue<String>,
    #[serde(default)]
    pub cognition_score: PatchNullable<i32>,
    #[serde(default)]
    pub cognitive_impairment: PatchValue<String>,
    #[serde(default)]
    pub capacity_concern: PatchValue<String>,
    #[serde(default)]
    pub cranial_nerves_notes: PatchValue<String>,
    #[serde(default)]
    pub motor_power: PatchValue<String>,
    #[serde(default)]
    pub sensory_notes: PatchValue<String>,
    #[serde(default)]
    pub reflexes: PatchValue<String>,
    #[serde(default)]
    pub recent_stroke_tia: PatchValue<String>,
    #[serde(default)]
    pub days_since_stroke_tia: PatchNullable<i32>,
    #[serde(default)]
    pub seizure_disorder: PatchValue<String>,
    #[serde(default)]
    pub creatinine_umol_l: PatchNullable<i32>,
    #[serde(default)]
    pub egfr_ml_min_1_73m2: PatchNullable<i32>,
    #[serde(default)]
    pub urea_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub potassium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub sodium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub dialysis_status: PatchValue<String>,
    #[serde(default)]
    pub ckd_stage: PatchValue<String>,
    #[serde(default)]
    pub bilirubin_umol_l: PatchNullable<i32>,
    #[serde(default)]
    pub alt_u_l: PatchNullable<i32>,
    #[serde(default)]
    pub ast_u_l: PatchNullable<i32>,
    #[serde(default)]
    pub alp_u_l: PatchNullable<i32>,
    #[serde(default)]
    pub albumin_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub chronic_liver_disease: PatchValue<String>,
    #[serde(default)]
    pub child_pugh_class: PatchValue<String>,
    #[serde(default)]
    pub hb_g_l: PatchNullable<i32>,
    #[serde(default)]
    pub wcc_10_9_l: PatchNullable<f64>,
    #[serde(default)]
    pub platelets_10_9_l: PatchNullable<i32>,
    #[serde(default)]
    pub mcv_fl: PatchNullable<f64>,
    #[serde(default)]
    pub ferritin_ug_l: PatchNullable<i32>,
    #[serde(default)]
    pub transferrin_saturation_percent: PatchNullable<f64>,
    #[serde(default)]
    pub inr: PatchNullable<f64>,
    #[serde(default)]
    pub aptt_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub fibrinogen_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub on_anticoagulant: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_type: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_hold_plan: PatchValue<String>,
    #[serde(default)]
    pub group_and_save: PatchValue<String>,
    #[serde(default)]
    pub crossmatch_units: PatchNullable<i32>,
    #[serde(default)]
    pub last_transfusion_date: PatchNullable<Date>,
    #[serde(default)]
    pub anaemia_severity: PatchValue<String>,
    #[serde(default)]
    pub diabetes_type: PatchValue<String>,
    #[serde(default)]
    pub diabetes_on_insulin: PatchValue<String>,
    #[serde(default)]
    pub hba1c_mmol_mol: PatchNullable<i32>,
    #[serde(default)]
    pub fasting_glucose_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub random_glucose_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub diabetes_control: PatchValue<String>,
    #[serde(default)]
    pub diabetes_complications: PatchValue<String>,
    #[serde(default)]
    pub thyroid_status: PatchValue<String>,
    #[serde(default)]
    pub tsh_mu_l: PatchNullable<f64>,
    #[serde(default)]
    pub adrenal_status: PatchValue<String>,
    #[serde(default)]
    pub on_long_term_steroids: PatchValue<String>,
    #[serde(default)]
    pub steroid_dose_mg: PatchNullable<f64>,
    #[serde(default)]
    pub steroid_cover_plan: PatchValue<String>,
    #[serde(default)]
    pub abdominal_exam: PatchValue<String>,
    #[serde(default)]
    pub abdominal_notes: PatchValue<String>,
    #[serde(default)]
    pub reflux_symptoms: PatchValue<String>,
    #[serde(default)]
    pub hiatus_hernia: PatchValue<String>,
    #[serde(default)]
    pub previous_gastric_surgery: PatchValue<String>,
    #[serde(default)]
    pub ng_tube: PatchValue<String>,
    #[serde(default)]
    pub stoma: PatchValue<String>,
    #[serde(default)]
    pub fasting_confirmed: PatchValue<String>,
    #[serde(default)]
    pub last_solid_food_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub last_clear_fluid_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub rapid_sequence_induction_needed: PatchValue<String>,
    #[serde(default)]
    pub spine_exam: PatchValue<String>,
    #[serde(default)]
    pub spine_notes: PatchValue<String>,
    #[serde(default)]
    pub neuraxial_suitable: PatchValue<String>,
    #[serde(default)]
    pub joint_rom_hip: PatchValue<String>,
    #[serde(default)]
    pub joint_rom_shoulder: PatchValue<String>,
    #[serde(default)]
    pub joint_rom_neck: PatchValue<String>,
    #[serde(default)]
    pub skin_iv_access: PatchValue<String>,
    #[serde(default)]
    pub skin_block_site: PatchValue<String>,
    #[serde(default)]
    pub pressure_ulcer_risk: PatchValue<String>,
    #[serde(default)]
    pub name: PatchValue<String>,
    #[serde(default)]
    pub dose: PatchValue<String>,
    #[serde(default)]
    pub route: PatchValue<String>,
    #[serde(default)]
    pub frequency: PatchValue<String>,
    #[serde(default)]
    pub indication: PatchValue<String>,
    #[serde(default)]
    pub class: PatchValue<String>,
    #[serde(default)]
    pub perioperative_action: PatchValue<String>,
    #[serde(default)]
    pub perioperative_notes: PatchValue<String>,
    #[serde(default)]
    pub last_dose_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub allergen: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub reaction_type: PatchValue<String>,
    #[serde(default)]
    pub reaction_severity: PatchValue<String>,
    #[serde(default)]
    pub reaction_notes: PatchValue<String>,
    #[serde(default)]
    pub verified: PatchValue<String>,
    #[serde(default)]
    pub mets_estimate: PatchNullable<f64>,
    #[serde(default)]
    pub dasi_score: PatchNullable<f64>,
    #[serde(default)]
    pub ecog_performance_status: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_frailty_scale: PatchNullable<i32>,
    #[serde(default)]
    pub six_minute_walk_metres: PatchNullable<i32>,
    #[serde(default)]
    pub sts_one_minute_reps: PatchNullable<i32>,
    #[serde(default)]
    pub tug_seconds: PatchNullable<f64>,
    #[serde(default)]
    pub cpet_performed: PatchValue<String>,
    #[serde(default)]
    pub cpet_vo2_peak_ml_kg_min: PatchNullable<f64>,
    #[serde(default)]
    pub cpet_anaerobic_threshold_ml_kg_min: PatchNullable<f64>,
    #[serde(default)]
    pub cpet_notes: PatchValue<String>,
    #[serde(default)]
    pub malnutrition_risk: PatchValue<String>,
    #[serde(default)]
    pub unintentional_weight_loss_kg: PatchNullable<f64>,
    #[serde(default)]
    pub technique: PatchValue<String>,
    #[serde(default)]
    pub airway_plan: PatchValue<String>,
    #[serde(default)]
    pub rsi_planned: PatchValue<String>,
    #[serde(default)]
    pub monitoring_level: PatchValue<String>,
    #[serde(default)]
    pub analgesia_plan: PatchValue<String>,
    #[serde(default)]
    pub regional_block_planned: PatchValue<String>,
    #[serde(default)]
    pub dvt_prophylaxis: PatchValue<String>,
    #[serde(default)]
    pub antibiotic_prophylaxis: PatchValue<String>,
    #[serde(default)]
    pub post_op_disposition: PatchValue<String>,
    #[serde(default)]
    pub anticipated_length_of_stay_days: PatchNullable<i32>,
    #[serde(default)]
    pub special_equipment: PatchValue<String>,
    #[serde(default)]
    pub blood_products_required: PatchValue<String>,
    #[serde(default)]
    pub proforma_header_department: PatchValue<String>,
    #[serde(default)]
    pub proforma_header_registration_date: PatchValue<String>,
    #[serde(default)]
    pub proforma_header_pre_op_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub prev_anaes_anaesthetic_difficulty: PatchValue<bool>,
    #[serde(default)]
    pub prev_anaes_abnormal_reaction: PatchValue<bool>,
    #[serde(default)]
    pub prev_anaes_ponv: PatchValue<bool>,
    #[serde(default)]
    pub prev_anaes_malignant_hyperpyrexia: PatchValue<bool>,
    #[serde(default)]
    pub prev_anaes_difficult_intubation: PatchValue<bool>,
    #[serde(default)]
    pub prev_anaes_difficult_spinal_or_epidural: PatchValue<bool>,
    #[serde(default)]
    pub addiction_alcohol: PatchValue<bool>,
    #[serde(default)]
    pub addiction_smoking: PatchValue<bool>,
    #[serde(default)]
    pub addiction_fast_score3_or_more: PatchValue<bool>,
    #[serde(default)]
    pub addiction_betel: PatchValue<bool>,
    #[serde(default)]
    pub addiction_drugs: PatchValue<bool>,
    #[serde(default)]
    pub addiction_other: PatchValue<bool>,
    #[serde(default)]
    pub addiction_other_details: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_hypertension: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_mi: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_mi_within_past6_months: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_angina_or_chest_pain: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_angina_triggers: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_heart_failure: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_dyspnoea: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_dyspnoea_subtypes: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_palpitation: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_arrhythmia: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_syncope_or_fainting: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_heart_murmur: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_rheumatic_fever: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_pacemaker: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_pacemaker_last_check_within6_months: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_implanted_icd_crtd: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_angioplasty: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stenting: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stenting_within_past6_months: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stent_type: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_valve_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_cardiac_surgery: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_cardiac_surgery_within_past_year: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_peripheral_vascular_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_ischemic_heart_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_asthma: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_copd: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_tb: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_bronchiectasis: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_previous_hospital_admission: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_icu_admission: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_on_home_oxygen_or_nebulizers: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_uses_inhaler_daily_or_more: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_flu_cough_sputum: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_haemoptysis: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_sleep_apnoea: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_sleep_apnoea_using_cpap: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stop_bang_risk: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_other_respiratory_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_diabetes_mellitus: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_diabetes_diet_controlled: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_diabetes_drug_controlled: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_diabetes_insulin_controlled: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_diabetes_hba1c_over69: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_hypothyroid: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_hyperthyroid: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stroke_or_tia: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stroke_within3_months: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_stroke_residual_disability: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_epilepsy_or_seizures: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_epilepsy_control: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_ms: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_muscular_dystrophy: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_other_neurological_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_other_neurological_disease_details: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_dementia: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_creutzfeldt_jakob_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_growth_hormone_or_gonadotrophin: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_brain_or_spinal_cord_surgery: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_four_at_score: PatchNullable<i32>,
    #[serde(default)]
    pub pmh_proforma_complex_needs: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_renal_impairment: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_ckd_stage3: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_ckd_stage4_or_hemodialysis: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_liver_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_clotting_disorders_haemophilia: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_easy_bruising_prolonged_bleeding: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_dvt_or_pe: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_dvt_or_pe_within_past3_months: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_gord: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_any_other_disease: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_chronic_pain: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_duke_activity_status_index: PatchNullable<i32>,
    #[serde(default)]
    pub pmh_proforma_mets_score: PatchNullable<f64>,
    #[serde(default)]
    pub pmh_proforma_ongoing_medications: PatchValue<String>,
    #[serde(default)]
    pub pmh_proforma_cortisone_prednisone_steroid: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_blood_transfusion_history: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_chemotherapy_drugs: PatchValue<bool>,
    #[serde(default)]
    pub pmh_proforma_radiotherapy: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_mouth_opening: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_loose_teeth: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_denture_missing: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_mp_grade: PatchValue<String>,
    #[serde(default)]
    pub airway_exam_proforma_micrognathia: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_tm_distance_over65: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_mo_distance: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_tm_joint: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_short_neck_rom: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_difficult_airway: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_obesity_scoring: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_spine_back: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_scoliosis: PatchValue<bool>,
    #[serde(default)]
    pub airway_exam_proforma_vitals_examination: PatchValue<bool>,
    #[serde(default)]
    pub vitals_proforma_height_cm: PatchNullable<f64>,
    #[serde(default)]
    pub vitals_proforma_weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub vitals_proforma_hr: PatchNullable<i32>,
    #[serde(default)]
    pub vitals_proforma_bp: PatchValue<String>,
    #[serde(default)]
    pub vitals_proforma_resp_rate: PatchNullable<i32>,
    #[serde(default)]
    pub vitals_proforma_spo2: PatchNullable<f64>,
    #[serde(default)]
    pub vitals_proforma_temp: PatchNullable<f64>,
    #[serde(default)]
    pub vitals_proforma_bmi: PatchNullable<f64>,
    #[serde(default)]
    pub gen_exam_proforma_pallor: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_icterus: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_cyanosis: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_clubbing: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_koilonychia: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_lymphadenopathy: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_edema: PatchValue<bool>,
    #[serde(default)]
    pub gen_exam_proforma_jvp: PatchValue<bool>,
    #[serde(default)]
    pub invest_proforma_blood_group_haemoglobin: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_differential_n: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_differential_l: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_differential_e: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_differential_m: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_differential_b: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_absolute: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_nc: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_tlc: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_tpc: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_esr: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_crp: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_pcv: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_latex_rast: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_fbs: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_ppbs: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_hba1c: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_na: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_k: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_urea: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_creatinine: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_bilirubin_total: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_bilirubin_direct: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_alk_phosphatase: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_sgpt_alt: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_sgot_ast: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_bt: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_ct: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_pt: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_aptt: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_inr: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_ft3: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_ft4: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_tsh: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_ecg: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_chest_xray: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_pft: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_abg: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_two_d_echo: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_lvef_percent: PatchNullable<f64>,
    #[serde(default)]
    pub invest_proforma_tmt: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_ct_scan: PatchValue<String>,
    #[serde(default)]
    pub invest_proforma_mri: PatchValue<String>,
    #[serde(default)]
    pub risk_factors_cardiac: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_respiratory: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_diabetes: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_insulin: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_bmi_over40: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_anticoagulants: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_allergies: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_antiplatelets: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_egfr_under30: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_egfr30_to60: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_age_over70: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_pvd: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_liver_disease: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_vte_risk: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_complex_needs: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_anaemia: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_neuromuscular_disorders: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_others: PatchValue<bool>,
    #[serde(default)]
    pub risk_factors_others_details: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_anaesthetic_concerns: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_plan_tiva: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_plan_ra: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_plan_other: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_plan_other_details: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_list_for_ot_defer_not_fit: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_nil_orally_after: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_informed_written_consent: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_risks_benefits_alternatives_discussed: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_arrange_units_of_blood: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_arrange_post_op_icu: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_backup: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_do_investigations: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_do_special_orders: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_reviewed_high_risk_anaesthesia: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_reviewed_consent: PatchValue<bool>,
    #[serde(default)]
    pub anaes_plan_proforma_consultant_anaesthesiologist_name: PatchValue<String>,
    #[serde(default)]
    pub anaes_plan_proforma_consultant_anaesthesiologist_signature: PatchValue<String>,
    #[serde(default)]
    pub previous_anaesthetic_issues: PatchValue<String>,
    #[serde(default)]
    pub previous_anaesthetic_issues_details: PatchValue<String>,
    #[serde(default)]
    pub family_history_anaesthetic_complications: PatchValue<String>,
    #[serde(default)]
    pub family_history_anaesthetic_complications_details: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            site_name: self.site_name.apply(current.site_name),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            planned_procedure: self.planned_procedure.apply(current.planned_procedure),
            surgical_specialty: self.surgical_specialty.apply(current.surgical_specialty),
            urgency: self.urgency.apply(current.urgency),
            laterality: self.laterality.apply(current.laterality),
            surgical_severity: self.surgical_severity.apply(current.surgical_severity),
            anticipated_blood_loss_ml: self.anticipated_blood_loss_ml.apply(current.anticipated_blood_loss_ml),
            anticipated_duration_minutes: self.anticipated_duration_minutes.apply(current.anticipated_duration_minutes),
            consultant_surgeon: self.consultant_surgeon.apply(current.consultant_surgeon),
            planned_date: self.planned_date.apply(current.planned_date),
            systolic_bp: self.systolic_bp.apply(current.systolic_bp),
            diastolic_bp: self.diastolic_bp.apply(current.diastolic_bp),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            spo2_percent: self.spo2_percent.apply(current.spo2_percent),
            temperature_celsius: self.temperature_celsius.apply(current.temperature_celsius),
            capillary_refill_seconds: self.capillary_refill_seconds.apply(current.capillary_refill_seconds),
            pain_score_0_10: self.pain_score_0_10.apply(current.pain_score_0_10),
            on_room_air: self.on_room_air.apply(current.on_room_air),
            supplemental_oxygen_litres: self.supplemental_oxygen_litres.apply(current.supplemental_oxygen_litres),
            mallampati_class: self.mallampati_class.apply(current.mallampati_class),
            thyromental_distance_cm: self.thyromental_distance_cm.apply(current.thyromental_distance_cm),
            mouth_opening_cm: self.mouth_opening_cm.apply(current.mouth_opening_cm),
            inter_incisor_gap_cm: self.inter_incisor_gap_cm.apply(current.inter_incisor_gap_cm),
            neck_rom: self.neck_rom.apply(current.neck_rom),
            cervical_spine_stability: self.cervical_spine_stability.apply(current.cervical_spine_stability),
            dentition: self.dentition.apply(current.dentition),
            beard: self.beard.apply(current.beard),
            upper_lip_bite_test: self.upper_lip_bite_test.apply(current.upper_lip_bite_test),
            prior_difficult_intubation: self.prior_difficult_intubation.apply(current.prior_difficult_intubation),
            stopbang_snoring: self.stopbang_snoring.apply(current.stopbang_snoring),
            stopbang_tired: self.stopbang_tired.apply(current.stopbang_tired),
            stopbang_observed_apnoea: self.stopbang_observed_apnoea.apply(current.stopbang_observed_apnoea),
            stopbang_pressure: self.stopbang_pressure.apply(current.stopbang_pressure),
            stopbang_bmi_gt35: self.stopbang_bmi_gt35.apply(current.stopbang_bmi_gt35),
            stopbang_age_gt50: self.stopbang_age_gt50.apply(current.stopbang_age_gt50),
            stopbang_neck_gt40: self.stopbang_neck_gt40.apply(current.stopbang_neck_gt40),
            stopbang_male: self.stopbang_male.apply(current.stopbang_male),
            airway_notes: self.airway_notes.apply(current.airway_notes),
            heart_rhythm: self.heart_rhythm.apply(current.heart_rhythm),
            murmur_present: self.murmur_present.apply(current.murmur_present),
            murmur_description: self.murmur_description.apply(current.murmur_description),
            peripheral_pulses: self.peripheral_pulses.apply(current.peripheral_pulses),
            jvp_raised: self.jvp_raised.apply(current.jvp_raised),
            peripheral_oedema: self.peripheral_oedema.apply(current.peripheral_oedema),
            ecg_performed: self.ecg_performed.apply(current.ecg_performed),
            ecg_rhythm: self.ecg_rhythm.apply(current.ecg_rhythm),
            ecg_rate_bpm: self.ecg_rate_bpm.apply(current.ecg_rate_bpm),
            ecg_axis: self.ecg_axis.apply(current.ecg_axis),
            ecg_ischaemic_changes: self.ecg_ischaemic_changes.apply(current.ecg_ischaemic_changes),
            ecg_notes: self.ecg_notes.apply(current.ecg_notes),
            echo_performed: self.echo_performed.apply(current.echo_performed),
            echo_ef_percent: self.echo_ef_percent.apply(current.echo_ef_percent),
            echo_notes: self.echo_notes.apply(current.echo_notes),
            history_ihd: self.history_ihd.apply(current.history_ihd),
            history_chf: self.history_chf.apply(current.history_chf),
            history_stroke_tia: self.history_stroke_tia.apply(current.history_stroke_tia),
            recent_mi_within_3_months: self.recent_mi_within_3_months.apply(current.recent_mi_within_3_months),
            pacemaker_or_icd: self.pacemaker_or_icd.apply(current.pacemaker_or_icd),
            severe_valve_dysfunction: self.severe_valve_dysfunction.apply(current.severe_valve_dysfunction),
            active_angina: self.active_angina.apply(current.active_angina),
            breath_sounds: self.breath_sounds.apply(current.breath_sounds),
            wheeze: self.wheeze.apply(current.wheeze),
            crackles: self.crackles.apply(current.crackles),
            crepitations: self.crepitations.apply(current.crepitations),
            chest_wall_deformity: self.chest_wall_deformity.apply(current.chest_wall_deformity),
            asthma: self.asthma.apply(current.asthma),
            copd: self.copd.apply(current.copd),
            cxr_performed: self.cxr_performed.apply(current.cxr_performed),
            cxr_findings: self.cxr_findings.apply(current.cxr_findings),
            pft_performed: self.pft_performed.apply(current.pft_performed),
            pft_fev1_percent_predicted: self.pft_fev1_percent_predicted.apply(current.pft_fev1_percent_predicted),
            pft_fev1_fvc_ratio: self.pft_fev1_fvc_ratio.apply(current.pft_fev1_fvc_ratio),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            pack_years: self.pack_years.apply(current.pack_years),
            covid_history: self.covid_history.apply(current.covid_history),
            days_since_covid: self.days_since_covid.apply(current.days_since_covid),
            covid_unresolved_symptoms: self.covid_unresolved_symptoms.apply(current.covid_unresolved_symptoms),
            gcs_total: self.gcs_total.apply(current.gcs_total),
            gcs_eye: self.gcs_eye.apply(current.gcs_eye),
            gcs_verbal: self.gcs_verbal.apply(current.gcs_verbal),
            gcs_motor: self.gcs_motor.apply(current.gcs_motor),
            cognition_tool: self.cognition_tool.apply(current.cognition_tool),
            cognition_score: self.cognition_score.apply(current.cognition_score),
            cognitive_impairment: self.cognitive_impairment.apply(current.cognitive_impairment),
            capacity_concern: self.capacity_concern.apply(current.capacity_concern),
            cranial_nerves_notes: self.cranial_nerves_notes.apply(current.cranial_nerves_notes),
            motor_power: self.motor_power.apply(current.motor_power),
            sensory_notes: self.sensory_notes.apply(current.sensory_notes),
            reflexes: self.reflexes.apply(current.reflexes),
            recent_stroke_tia: self.recent_stroke_tia.apply(current.recent_stroke_tia),
            days_since_stroke_tia: self.days_since_stroke_tia.apply(current.days_since_stroke_tia),
            seizure_disorder: self.seizure_disorder.apply(current.seizure_disorder),
            creatinine_umol_l: self.creatinine_umol_l.apply(current.creatinine_umol_l),
            egfr_ml_min_1_73m2: self.egfr_ml_min_1_73m2.apply(current.egfr_ml_min_1_73m2),
            urea_mmol_l: self.urea_mmol_l.apply(current.urea_mmol_l),
            potassium_mmol_l: self.potassium_mmol_l.apply(current.potassium_mmol_l),
            sodium_mmol_l: self.sodium_mmol_l.apply(current.sodium_mmol_l),
            dialysis_status: self.dialysis_status.apply(current.dialysis_status),
            ckd_stage: self.ckd_stage.apply(current.ckd_stage),
            bilirubin_umol_l: self.bilirubin_umol_l.apply(current.bilirubin_umol_l),
            alt_u_l: self.alt_u_l.apply(current.alt_u_l),
            ast_u_l: self.ast_u_l.apply(current.ast_u_l),
            alp_u_l: self.alp_u_l.apply(current.alp_u_l),
            albumin_g_l: self.albumin_g_l.apply(current.albumin_g_l),
            chronic_liver_disease: self.chronic_liver_disease.apply(current.chronic_liver_disease),
            child_pugh_class: self.child_pugh_class.apply(current.child_pugh_class),
            hb_g_l: self.hb_g_l.apply(current.hb_g_l),
            wcc_10_9_l: self.wcc_10_9_l.apply(current.wcc_10_9_l),
            platelets_10_9_l: self.platelets_10_9_l.apply(current.platelets_10_9_l),
            mcv_fl: self.mcv_fl.apply(current.mcv_fl),
            ferritin_ug_l: self.ferritin_ug_l.apply(current.ferritin_ug_l),
            transferrin_saturation_percent: self.transferrin_saturation_percent.apply(current.transferrin_saturation_percent),
            inr: self.inr.apply(current.inr),
            aptt_seconds: self.aptt_seconds.apply(current.aptt_seconds),
            fibrinogen_g_l: self.fibrinogen_g_l.apply(current.fibrinogen_g_l),
            on_anticoagulant: self.on_anticoagulant.apply(current.on_anticoagulant),
            anticoagulant_type: self.anticoagulant_type.apply(current.anticoagulant_type),
            anticoagulant_hold_plan: self.anticoagulant_hold_plan.apply(current.anticoagulant_hold_plan),
            group_and_save: self.group_and_save.apply(current.group_and_save),
            crossmatch_units: self.crossmatch_units.apply(current.crossmatch_units),
            last_transfusion_date: self.last_transfusion_date.apply(current.last_transfusion_date),
            anaemia_severity: self.anaemia_severity.apply(current.anaemia_severity),
            diabetes_type: self.diabetes_type.apply(current.diabetes_type),
            diabetes_on_insulin: self.diabetes_on_insulin.apply(current.diabetes_on_insulin),
            hba1c_mmol_mol: self.hba1c_mmol_mol.apply(current.hba1c_mmol_mol),
            fasting_glucose_mmol_l: self.fasting_glucose_mmol_l.apply(current.fasting_glucose_mmol_l),
            random_glucose_mmol_l: self.random_glucose_mmol_l.apply(current.random_glucose_mmol_l),
            diabetes_control: self.diabetes_control.apply(current.diabetes_control),
            diabetes_complications: self.diabetes_complications.apply(current.diabetes_complications),
            thyroid_status: self.thyroid_status.apply(current.thyroid_status),
            tsh_mu_l: self.tsh_mu_l.apply(current.tsh_mu_l),
            adrenal_status: self.adrenal_status.apply(current.adrenal_status),
            on_long_term_steroids: self.on_long_term_steroids.apply(current.on_long_term_steroids),
            steroid_dose_mg: self.steroid_dose_mg.apply(current.steroid_dose_mg),
            steroid_cover_plan: self.steroid_cover_plan.apply(current.steroid_cover_plan),
            abdominal_exam: self.abdominal_exam.apply(current.abdominal_exam),
            abdominal_notes: self.abdominal_notes.apply(current.abdominal_notes),
            reflux_symptoms: self.reflux_symptoms.apply(current.reflux_symptoms),
            hiatus_hernia: self.hiatus_hernia.apply(current.hiatus_hernia),
            previous_gastric_surgery: self.previous_gastric_surgery.apply(current.previous_gastric_surgery),
            ng_tube: self.ng_tube.apply(current.ng_tube),
            stoma: self.stoma.apply(current.stoma),
            fasting_confirmed: self.fasting_confirmed.apply(current.fasting_confirmed),
            last_solid_food_at: self.last_solid_food_at.apply(current.last_solid_food_at),
            last_clear_fluid_at: self.last_clear_fluid_at.apply(current.last_clear_fluid_at),
            rapid_sequence_induction_needed: self.rapid_sequence_induction_needed.apply(current.rapid_sequence_induction_needed),
            spine_exam: self.spine_exam.apply(current.spine_exam),
            spine_notes: self.spine_notes.apply(current.spine_notes),
            neuraxial_suitable: self.neuraxial_suitable.apply(current.neuraxial_suitable),
            joint_rom_hip: self.joint_rom_hip.apply(current.joint_rom_hip),
            joint_rom_shoulder: self.joint_rom_shoulder.apply(current.joint_rom_shoulder),
            joint_rom_neck: self.joint_rom_neck.apply(current.joint_rom_neck),
            skin_iv_access: self.skin_iv_access.apply(current.skin_iv_access),
            skin_block_site: self.skin_block_site.apply(current.skin_block_site),
            pressure_ulcer_risk: self.pressure_ulcer_risk.apply(current.pressure_ulcer_risk),
            name: self.name.apply(current.name),
            dose: self.dose.apply(current.dose),
            route: self.route.apply(current.route),
            frequency: self.frequency.apply(current.frequency),
            indication: self.indication.apply(current.indication),
            class: self.class.apply(current.class),
            perioperative_action: self.perioperative_action.apply(current.perioperative_action),
            perioperative_notes: self.perioperative_notes.apply(current.perioperative_notes),
            last_dose_at: self.last_dose_at.apply(current.last_dose_at),
            allergen: self.allergen.apply(current.allergen),
            category: self.category.apply(current.category),
            reaction_type: self.reaction_type.apply(current.reaction_type),
            reaction_severity: self.reaction_severity.apply(current.reaction_severity),
            reaction_notes: self.reaction_notes.apply(current.reaction_notes),
            verified: self.verified.apply(current.verified),
            mets_estimate: self.mets_estimate.apply(current.mets_estimate),
            dasi_score: self.dasi_score.apply(current.dasi_score),
            ecog_performance_status: self.ecog_performance_status.apply(current.ecog_performance_status),
            clinical_frailty_scale: self.clinical_frailty_scale.apply(current.clinical_frailty_scale),
            six_minute_walk_metres: self.six_minute_walk_metres.apply(current.six_minute_walk_metres),
            sts_one_minute_reps: self.sts_one_minute_reps.apply(current.sts_one_minute_reps),
            tug_seconds: self.tug_seconds.apply(current.tug_seconds),
            cpet_performed: self.cpet_performed.apply(current.cpet_performed),
            cpet_vo2_peak_ml_kg_min: self.cpet_vo2_peak_ml_kg_min.apply(current.cpet_vo2_peak_ml_kg_min),
            cpet_anaerobic_threshold_ml_kg_min: self.cpet_anaerobic_threshold_ml_kg_min.apply(current.cpet_anaerobic_threshold_ml_kg_min),
            cpet_notes: self.cpet_notes.apply(current.cpet_notes),
            malnutrition_risk: self.malnutrition_risk.apply(current.malnutrition_risk),
            unintentional_weight_loss_kg: self.unintentional_weight_loss_kg.apply(current.unintentional_weight_loss_kg),
            technique: self.technique.apply(current.technique),
            airway_plan: self.airway_plan.apply(current.airway_plan),
            rsi_planned: self.rsi_planned.apply(current.rsi_planned),
            monitoring_level: self.monitoring_level.apply(current.monitoring_level),
            analgesia_plan: self.analgesia_plan.apply(current.analgesia_plan),
            regional_block_planned: self.regional_block_planned.apply(current.regional_block_planned),
            dvt_prophylaxis: self.dvt_prophylaxis.apply(current.dvt_prophylaxis),
            antibiotic_prophylaxis: self.antibiotic_prophylaxis.apply(current.antibiotic_prophylaxis),
            post_op_disposition: self.post_op_disposition.apply(current.post_op_disposition),
            anticipated_length_of_stay_days: self.anticipated_length_of_stay_days.apply(current.anticipated_length_of_stay_days),
            special_equipment: self.special_equipment.apply(current.special_equipment),
            blood_products_required: self.blood_products_required.apply(current.blood_products_required),
            proforma_header_department: self.proforma_header_department.apply(current.proforma_header_department),
            proforma_header_registration_date: self.proforma_header_registration_date.apply(current.proforma_header_registration_date),
            proforma_header_pre_op_diagnosis: self.proforma_header_pre_op_diagnosis.apply(current.proforma_header_pre_op_diagnosis),
            prev_anaes_anaesthetic_difficulty: self.prev_anaes_anaesthetic_difficulty.apply(current.prev_anaes_anaesthetic_difficulty),
            prev_anaes_abnormal_reaction: self.prev_anaes_abnormal_reaction.apply(current.prev_anaes_abnormal_reaction),
            prev_anaes_ponv: self.prev_anaes_ponv.apply(current.prev_anaes_ponv),
            prev_anaes_malignant_hyperpyrexia: self.prev_anaes_malignant_hyperpyrexia.apply(current.prev_anaes_malignant_hyperpyrexia),
            prev_anaes_difficult_intubation: self.prev_anaes_difficult_intubation.apply(current.prev_anaes_difficult_intubation),
            prev_anaes_difficult_spinal_or_epidural: self.prev_anaes_difficult_spinal_or_epidural.apply(current.prev_anaes_difficult_spinal_or_epidural),
            addiction_alcohol: self.addiction_alcohol.apply(current.addiction_alcohol),
            addiction_smoking: self.addiction_smoking.apply(current.addiction_smoking),
            addiction_fast_score3_or_more: self.addiction_fast_score3_or_more.apply(current.addiction_fast_score3_or_more),
            addiction_betel: self.addiction_betel.apply(current.addiction_betel),
            addiction_drugs: self.addiction_drugs.apply(current.addiction_drugs),
            addiction_other: self.addiction_other.apply(current.addiction_other),
            addiction_other_details: self.addiction_other_details.apply(current.addiction_other_details),
            pmh_proforma_hypertension: self.pmh_proforma_hypertension.apply(current.pmh_proforma_hypertension),
            pmh_proforma_mi: self.pmh_proforma_mi.apply(current.pmh_proforma_mi),
            pmh_proforma_mi_within_past6_months: self.pmh_proforma_mi_within_past6_months.apply(current.pmh_proforma_mi_within_past6_months),
            pmh_proforma_angina_or_chest_pain: self.pmh_proforma_angina_or_chest_pain.apply(current.pmh_proforma_angina_or_chest_pain),
            pmh_proforma_angina_triggers: self.pmh_proforma_angina_triggers.apply(current.pmh_proforma_angina_triggers),
            pmh_proforma_heart_failure: self.pmh_proforma_heart_failure.apply(current.pmh_proforma_heart_failure),
            pmh_proforma_dyspnoea: self.pmh_proforma_dyspnoea.apply(current.pmh_proforma_dyspnoea),
            pmh_proforma_dyspnoea_subtypes: self.pmh_proforma_dyspnoea_subtypes.apply(current.pmh_proforma_dyspnoea_subtypes),
            pmh_proforma_palpitation: self.pmh_proforma_palpitation.apply(current.pmh_proforma_palpitation),
            pmh_proforma_arrhythmia: self.pmh_proforma_arrhythmia.apply(current.pmh_proforma_arrhythmia),
            pmh_proforma_syncope_or_fainting: self.pmh_proforma_syncope_or_fainting.apply(current.pmh_proforma_syncope_or_fainting),
            pmh_proforma_heart_murmur: self.pmh_proforma_heart_murmur.apply(current.pmh_proforma_heart_murmur),
            pmh_proforma_rheumatic_fever: self.pmh_proforma_rheumatic_fever.apply(current.pmh_proforma_rheumatic_fever),
            pmh_proforma_pacemaker: self.pmh_proforma_pacemaker.apply(current.pmh_proforma_pacemaker),
            pmh_proforma_pacemaker_last_check_within6_months: self.pmh_proforma_pacemaker_last_check_within6_months.apply(current.pmh_proforma_pacemaker_last_check_within6_months),
            pmh_proforma_implanted_icd_crtd: self.pmh_proforma_implanted_icd_crtd.apply(current.pmh_proforma_implanted_icd_crtd),
            pmh_proforma_angioplasty: self.pmh_proforma_angioplasty.apply(current.pmh_proforma_angioplasty),
            pmh_proforma_stenting: self.pmh_proforma_stenting.apply(current.pmh_proforma_stenting),
            pmh_proforma_stenting_within_past6_months: self.pmh_proforma_stenting_within_past6_months.apply(current.pmh_proforma_stenting_within_past6_months),
            pmh_proforma_stent_type: self.pmh_proforma_stent_type.apply(current.pmh_proforma_stent_type),
            pmh_proforma_valve_disease: self.pmh_proforma_valve_disease.apply(current.pmh_proforma_valve_disease),
            pmh_proforma_cardiac_surgery: self.pmh_proforma_cardiac_surgery.apply(current.pmh_proforma_cardiac_surgery),
            pmh_proforma_cardiac_surgery_within_past_year: self.pmh_proforma_cardiac_surgery_within_past_year.apply(current.pmh_proforma_cardiac_surgery_within_past_year),
            pmh_proforma_peripheral_vascular_disease: self.pmh_proforma_peripheral_vascular_disease.apply(current.pmh_proforma_peripheral_vascular_disease),
            pmh_proforma_ischemic_heart_disease: self.pmh_proforma_ischemic_heart_disease.apply(current.pmh_proforma_ischemic_heart_disease),
            pmh_proforma_asthma: self.pmh_proforma_asthma.apply(current.pmh_proforma_asthma),
            pmh_proforma_copd: self.pmh_proforma_copd.apply(current.pmh_proforma_copd),
            pmh_proforma_tb: self.pmh_proforma_tb.apply(current.pmh_proforma_tb),
            pmh_proforma_bronchiectasis: self.pmh_proforma_bronchiectasis.apply(current.pmh_proforma_bronchiectasis),
            pmh_proforma_previous_hospital_admission: self.pmh_proforma_previous_hospital_admission.apply(current.pmh_proforma_previous_hospital_admission),
            pmh_proforma_icu_admission: self.pmh_proforma_icu_admission.apply(current.pmh_proforma_icu_admission),
            pmh_proforma_on_home_oxygen_or_nebulizers: self.pmh_proforma_on_home_oxygen_or_nebulizers.apply(current.pmh_proforma_on_home_oxygen_or_nebulizers),
            pmh_proforma_uses_inhaler_daily_or_more: self.pmh_proforma_uses_inhaler_daily_or_more.apply(current.pmh_proforma_uses_inhaler_daily_or_more),
            pmh_proforma_flu_cough_sputum: self.pmh_proforma_flu_cough_sputum.apply(current.pmh_proforma_flu_cough_sputum),
            pmh_proforma_haemoptysis: self.pmh_proforma_haemoptysis.apply(current.pmh_proforma_haemoptysis),
            pmh_proforma_sleep_apnoea: self.pmh_proforma_sleep_apnoea.apply(current.pmh_proforma_sleep_apnoea),
            pmh_proforma_sleep_apnoea_using_cpap: self.pmh_proforma_sleep_apnoea_using_cpap.apply(current.pmh_proforma_sleep_apnoea_using_cpap),
            pmh_proforma_stop_bang_risk: self.pmh_proforma_stop_bang_risk.apply(current.pmh_proforma_stop_bang_risk),
            pmh_proforma_other_respiratory_disease: self.pmh_proforma_other_respiratory_disease.apply(current.pmh_proforma_other_respiratory_disease),
            pmh_proforma_diabetes_mellitus: self.pmh_proforma_diabetes_mellitus.apply(current.pmh_proforma_diabetes_mellitus),
            pmh_proforma_diabetes_diet_controlled: self.pmh_proforma_diabetes_diet_controlled.apply(current.pmh_proforma_diabetes_diet_controlled),
            pmh_proforma_diabetes_drug_controlled: self.pmh_proforma_diabetes_drug_controlled.apply(current.pmh_proforma_diabetes_drug_controlled),
            pmh_proforma_diabetes_insulin_controlled: self.pmh_proforma_diabetes_insulin_controlled.apply(current.pmh_proforma_diabetes_insulin_controlled),
            pmh_proforma_diabetes_hba1c_over69: self.pmh_proforma_diabetes_hba1c_over69.apply(current.pmh_proforma_diabetes_hba1c_over69),
            pmh_proforma_hypothyroid: self.pmh_proforma_hypothyroid.apply(current.pmh_proforma_hypothyroid),
            pmh_proforma_hyperthyroid: self.pmh_proforma_hyperthyroid.apply(current.pmh_proforma_hyperthyroid),
            pmh_proforma_stroke_or_tia: self.pmh_proforma_stroke_or_tia.apply(current.pmh_proforma_stroke_or_tia),
            pmh_proforma_stroke_within3_months: self.pmh_proforma_stroke_within3_months.apply(current.pmh_proforma_stroke_within3_months),
            pmh_proforma_stroke_residual_disability: self.pmh_proforma_stroke_residual_disability.apply(current.pmh_proforma_stroke_residual_disability),
            pmh_proforma_epilepsy_or_seizures: self.pmh_proforma_epilepsy_or_seizures.apply(current.pmh_proforma_epilepsy_or_seizures),
            pmh_proforma_epilepsy_control: self.pmh_proforma_epilepsy_control.apply(current.pmh_proforma_epilepsy_control),
            pmh_proforma_ms: self.pmh_proforma_ms.apply(current.pmh_proforma_ms),
            pmh_proforma_muscular_dystrophy: self.pmh_proforma_muscular_dystrophy.apply(current.pmh_proforma_muscular_dystrophy),
            pmh_proforma_other_neurological_disease: self.pmh_proforma_other_neurological_disease.apply(current.pmh_proforma_other_neurological_disease),
            pmh_proforma_other_neurological_disease_details: self.pmh_proforma_other_neurological_disease_details.apply(current.pmh_proforma_other_neurological_disease_details),
            pmh_proforma_dementia: self.pmh_proforma_dementia.apply(current.pmh_proforma_dementia),
            pmh_proforma_creutzfeldt_jakob_disease: self.pmh_proforma_creutzfeldt_jakob_disease.apply(current.pmh_proforma_creutzfeldt_jakob_disease),
            pmh_proforma_growth_hormone_or_gonadotrophin: self.pmh_proforma_growth_hormone_or_gonadotrophin.apply(current.pmh_proforma_growth_hormone_or_gonadotrophin),
            pmh_proforma_brain_or_spinal_cord_surgery: self.pmh_proforma_brain_or_spinal_cord_surgery.apply(current.pmh_proforma_brain_or_spinal_cord_surgery),
            pmh_proforma_four_at_score: self.pmh_proforma_four_at_score.apply(current.pmh_proforma_four_at_score),
            pmh_proforma_complex_needs: self.pmh_proforma_complex_needs.apply(current.pmh_proforma_complex_needs),
            pmh_proforma_renal_impairment: self.pmh_proforma_renal_impairment.apply(current.pmh_proforma_renal_impairment),
            pmh_proforma_ckd_stage3: self.pmh_proforma_ckd_stage3.apply(current.pmh_proforma_ckd_stage3),
            pmh_proforma_ckd_stage4_or_hemodialysis: self.pmh_proforma_ckd_stage4_or_hemodialysis.apply(current.pmh_proforma_ckd_stage4_or_hemodialysis),
            pmh_proforma_liver_disease: self.pmh_proforma_liver_disease.apply(current.pmh_proforma_liver_disease),
            pmh_proforma_clotting_disorders_haemophilia: self.pmh_proforma_clotting_disorders_haemophilia.apply(current.pmh_proforma_clotting_disorders_haemophilia),
            pmh_proforma_easy_bruising_prolonged_bleeding: self.pmh_proforma_easy_bruising_prolonged_bleeding.apply(current.pmh_proforma_easy_bruising_prolonged_bleeding),
            pmh_proforma_dvt_or_pe: self.pmh_proforma_dvt_or_pe.apply(current.pmh_proforma_dvt_or_pe),
            pmh_proforma_dvt_or_pe_within_past3_months: self.pmh_proforma_dvt_or_pe_within_past3_months.apply(current.pmh_proforma_dvt_or_pe_within_past3_months),
            pmh_proforma_gord: self.pmh_proforma_gord.apply(current.pmh_proforma_gord),
            pmh_proforma_any_other_disease: self.pmh_proforma_any_other_disease.apply(current.pmh_proforma_any_other_disease),
            pmh_proforma_chronic_pain: self.pmh_proforma_chronic_pain.apply(current.pmh_proforma_chronic_pain),
            pmh_proforma_duke_activity_status_index: self.pmh_proforma_duke_activity_status_index.apply(current.pmh_proforma_duke_activity_status_index),
            pmh_proforma_mets_score: self.pmh_proforma_mets_score.apply(current.pmh_proforma_mets_score),
            pmh_proforma_ongoing_medications: self.pmh_proforma_ongoing_medications.apply(current.pmh_proforma_ongoing_medications),
            pmh_proforma_cortisone_prednisone_steroid: self.pmh_proforma_cortisone_prednisone_steroid.apply(current.pmh_proforma_cortisone_prednisone_steroid),
            pmh_proforma_blood_transfusion_history: self.pmh_proforma_blood_transfusion_history.apply(current.pmh_proforma_blood_transfusion_history),
            pmh_proforma_chemotherapy_drugs: self.pmh_proforma_chemotherapy_drugs.apply(current.pmh_proforma_chemotherapy_drugs),
            pmh_proforma_radiotherapy: self.pmh_proforma_radiotherapy.apply(current.pmh_proforma_radiotherapy),
            airway_exam_proforma_mouth_opening: self.airway_exam_proforma_mouth_opening.apply(current.airway_exam_proforma_mouth_opening),
            airway_exam_proforma_loose_teeth: self.airway_exam_proforma_loose_teeth.apply(current.airway_exam_proforma_loose_teeth),
            airway_exam_proforma_denture_missing: self.airway_exam_proforma_denture_missing.apply(current.airway_exam_proforma_denture_missing),
            airway_exam_proforma_mp_grade: self.airway_exam_proforma_mp_grade.apply(current.airway_exam_proforma_mp_grade),
            airway_exam_proforma_micrognathia: self.airway_exam_proforma_micrognathia.apply(current.airway_exam_proforma_micrognathia),
            airway_exam_proforma_tm_distance_over65: self.airway_exam_proforma_tm_distance_over65.apply(current.airway_exam_proforma_tm_distance_over65),
            airway_exam_proforma_mo_distance: self.airway_exam_proforma_mo_distance.apply(current.airway_exam_proforma_mo_distance),
            airway_exam_proforma_tm_joint: self.airway_exam_proforma_tm_joint.apply(current.airway_exam_proforma_tm_joint),
            airway_exam_proforma_short_neck_rom: self.airway_exam_proforma_short_neck_rom.apply(current.airway_exam_proforma_short_neck_rom),
            airway_exam_proforma_difficult_airway: self.airway_exam_proforma_difficult_airway.apply(current.airway_exam_proforma_difficult_airway),
            airway_exam_proforma_obesity_scoring: self.airway_exam_proforma_obesity_scoring.apply(current.airway_exam_proforma_obesity_scoring),
            airway_exam_proforma_spine_back: self.airway_exam_proforma_spine_back.apply(current.airway_exam_proforma_spine_back),
            airway_exam_proforma_scoliosis: self.airway_exam_proforma_scoliosis.apply(current.airway_exam_proforma_scoliosis),
            airway_exam_proforma_vitals_examination: self.airway_exam_proforma_vitals_examination.apply(current.airway_exam_proforma_vitals_examination),
            vitals_proforma_height_cm: self.vitals_proforma_height_cm.apply(current.vitals_proforma_height_cm),
            vitals_proforma_weight_kg: self.vitals_proforma_weight_kg.apply(current.vitals_proforma_weight_kg),
            vitals_proforma_hr: self.vitals_proforma_hr.apply(current.vitals_proforma_hr),
            vitals_proforma_bp: self.vitals_proforma_bp.apply(current.vitals_proforma_bp),
            vitals_proforma_resp_rate: self.vitals_proforma_resp_rate.apply(current.vitals_proforma_resp_rate),
            vitals_proforma_spo2: self.vitals_proforma_spo2.apply(current.vitals_proforma_spo2),
            vitals_proforma_temp: self.vitals_proforma_temp.apply(current.vitals_proforma_temp),
            vitals_proforma_bmi: self.vitals_proforma_bmi.apply(current.vitals_proforma_bmi),
            gen_exam_proforma_pallor: self.gen_exam_proforma_pallor.apply(current.gen_exam_proforma_pallor),
            gen_exam_proforma_icterus: self.gen_exam_proforma_icterus.apply(current.gen_exam_proforma_icterus),
            gen_exam_proforma_cyanosis: self.gen_exam_proforma_cyanosis.apply(current.gen_exam_proforma_cyanosis),
            gen_exam_proforma_clubbing: self.gen_exam_proforma_clubbing.apply(current.gen_exam_proforma_clubbing),
            gen_exam_proforma_koilonychia: self.gen_exam_proforma_koilonychia.apply(current.gen_exam_proforma_koilonychia),
            gen_exam_proforma_lymphadenopathy: self.gen_exam_proforma_lymphadenopathy.apply(current.gen_exam_proforma_lymphadenopathy),
            gen_exam_proforma_edema: self.gen_exam_proforma_edema.apply(current.gen_exam_proforma_edema),
            gen_exam_proforma_jvp: self.gen_exam_proforma_jvp.apply(current.gen_exam_proforma_jvp),
            invest_proforma_blood_group_haemoglobin: self.invest_proforma_blood_group_haemoglobin.apply(current.invest_proforma_blood_group_haemoglobin),
            invest_proforma_differential_n: self.invest_proforma_differential_n.apply(current.invest_proforma_differential_n),
            invest_proforma_differential_l: self.invest_proforma_differential_l.apply(current.invest_proforma_differential_l),
            invest_proforma_differential_e: self.invest_proforma_differential_e.apply(current.invest_proforma_differential_e),
            invest_proforma_differential_m: self.invest_proforma_differential_m.apply(current.invest_proforma_differential_m),
            invest_proforma_differential_b: self.invest_proforma_differential_b.apply(current.invest_proforma_differential_b),
            invest_proforma_absolute: self.invest_proforma_absolute.apply(current.invest_proforma_absolute),
            invest_proforma_nc: self.invest_proforma_nc.apply(current.invest_proforma_nc),
            invest_proforma_tlc: self.invest_proforma_tlc.apply(current.invest_proforma_tlc),
            invest_proforma_tpc: self.invest_proforma_tpc.apply(current.invest_proforma_tpc),
            invest_proforma_esr: self.invest_proforma_esr.apply(current.invest_proforma_esr),
            invest_proforma_crp: self.invest_proforma_crp.apply(current.invest_proforma_crp),
            invest_proforma_pcv: self.invest_proforma_pcv.apply(current.invest_proforma_pcv),
            invest_proforma_latex_rast: self.invest_proforma_latex_rast.apply(current.invest_proforma_latex_rast),
            invest_proforma_fbs: self.invest_proforma_fbs.apply(current.invest_proforma_fbs),
            invest_proforma_ppbs: self.invest_proforma_ppbs.apply(current.invest_proforma_ppbs),
            invest_proforma_hba1c: self.invest_proforma_hba1c.apply(current.invest_proforma_hba1c),
            invest_proforma_na: self.invest_proforma_na.apply(current.invest_proforma_na),
            invest_proforma_k: self.invest_proforma_k.apply(current.invest_proforma_k),
            invest_proforma_urea: self.invest_proforma_urea.apply(current.invest_proforma_urea),
            invest_proforma_creatinine: self.invest_proforma_creatinine.apply(current.invest_proforma_creatinine),
            invest_proforma_bilirubin_total: self.invest_proforma_bilirubin_total.apply(current.invest_proforma_bilirubin_total),
            invest_proforma_bilirubin_direct: self.invest_proforma_bilirubin_direct.apply(current.invest_proforma_bilirubin_direct),
            invest_proforma_alk_phosphatase: self.invest_proforma_alk_phosphatase.apply(current.invest_proforma_alk_phosphatase),
            invest_proforma_sgpt_alt: self.invest_proforma_sgpt_alt.apply(current.invest_proforma_sgpt_alt),
            invest_proforma_sgot_ast: self.invest_proforma_sgot_ast.apply(current.invest_proforma_sgot_ast),
            invest_proforma_bt: self.invest_proforma_bt.apply(current.invest_proforma_bt),
            invest_proforma_ct: self.invest_proforma_ct.apply(current.invest_proforma_ct),
            invest_proforma_pt: self.invest_proforma_pt.apply(current.invest_proforma_pt),
            invest_proforma_aptt: self.invest_proforma_aptt.apply(current.invest_proforma_aptt),
            invest_proforma_inr: self.invest_proforma_inr.apply(current.invest_proforma_inr),
            invest_proforma_ft3: self.invest_proforma_ft3.apply(current.invest_proforma_ft3),
            invest_proforma_ft4: self.invest_proforma_ft4.apply(current.invest_proforma_ft4),
            invest_proforma_tsh: self.invest_proforma_tsh.apply(current.invest_proforma_tsh),
            invest_proforma_ecg: self.invest_proforma_ecg.apply(current.invest_proforma_ecg),
            invest_proforma_chest_xray: self.invest_proforma_chest_xray.apply(current.invest_proforma_chest_xray),
            invest_proforma_pft: self.invest_proforma_pft.apply(current.invest_proforma_pft),
            invest_proforma_abg: self.invest_proforma_abg.apply(current.invest_proforma_abg),
            invest_proforma_two_d_echo: self.invest_proforma_two_d_echo.apply(current.invest_proforma_two_d_echo),
            invest_proforma_lvef_percent: self.invest_proforma_lvef_percent.apply(current.invest_proforma_lvef_percent),
            invest_proforma_tmt: self.invest_proforma_tmt.apply(current.invest_proforma_tmt),
            invest_proforma_ct_scan: self.invest_proforma_ct_scan.apply(current.invest_proforma_ct_scan),
            invest_proforma_mri: self.invest_proforma_mri.apply(current.invest_proforma_mri),
            risk_factors_cardiac: self.risk_factors_cardiac.apply(current.risk_factors_cardiac),
            risk_factors_respiratory: self.risk_factors_respiratory.apply(current.risk_factors_respiratory),
            risk_factors_diabetes: self.risk_factors_diabetes.apply(current.risk_factors_diabetes),
            risk_factors_insulin: self.risk_factors_insulin.apply(current.risk_factors_insulin),
            risk_factors_bmi_over40: self.risk_factors_bmi_over40.apply(current.risk_factors_bmi_over40),
            risk_factors_anticoagulants: self.risk_factors_anticoagulants.apply(current.risk_factors_anticoagulants),
            risk_factors_allergies: self.risk_factors_allergies.apply(current.risk_factors_allergies),
            risk_factors_antiplatelets: self.risk_factors_antiplatelets.apply(current.risk_factors_antiplatelets),
            risk_factors_egfr_under30: self.risk_factors_egfr_under30.apply(current.risk_factors_egfr_under30),
            risk_factors_egfr30_to60: self.risk_factors_egfr30_to60.apply(current.risk_factors_egfr30_to60),
            risk_factors_age_over70: self.risk_factors_age_over70.apply(current.risk_factors_age_over70),
            risk_factors_pvd: self.risk_factors_pvd.apply(current.risk_factors_pvd),
            risk_factors_liver_disease: self.risk_factors_liver_disease.apply(current.risk_factors_liver_disease),
            risk_factors_vte_risk: self.risk_factors_vte_risk.apply(current.risk_factors_vte_risk),
            risk_factors_complex_needs: self.risk_factors_complex_needs.apply(current.risk_factors_complex_needs),
            risk_factors_anaemia: self.risk_factors_anaemia.apply(current.risk_factors_anaemia),
            risk_factors_neuromuscular_disorders: self.risk_factors_neuromuscular_disorders.apply(current.risk_factors_neuromuscular_disorders),
            risk_factors_others: self.risk_factors_others.apply(current.risk_factors_others),
            risk_factors_others_details: self.risk_factors_others_details.apply(current.risk_factors_others_details),
            anaes_plan_proforma_anaesthetic_concerns: self.anaes_plan_proforma_anaesthetic_concerns.apply(current.anaes_plan_proforma_anaesthetic_concerns),
            anaes_plan_proforma_plan_tiva: self.anaes_plan_proforma_plan_tiva.apply(current.anaes_plan_proforma_plan_tiva),
            anaes_plan_proforma_plan_ra: self.anaes_plan_proforma_plan_ra.apply(current.anaes_plan_proforma_plan_ra),
            anaes_plan_proforma_plan_other: self.anaes_plan_proforma_plan_other.apply(current.anaes_plan_proforma_plan_other),
            anaes_plan_proforma_plan_other_details: self.anaes_plan_proforma_plan_other_details.apply(current.anaes_plan_proforma_plan_other_details),
            anaes_plan_proforma_list_for_ot_defer_not_fit: self.anaes_plan_proforma_list_for_ot_defer_not_fit.apply(current.anaes_plan_proforma_list_for_ot_defer_not_fit),
            anaes_plan_proforma_nil_orally_after: self.anaes_plan_proforma_nil_orally_after.apply(current.anaes_plan_proforma_nil_orally_after),
            anaes_plan_proforma_informed_written_consent: self.anaes_plan_proforma_informed_written_consent.apply(current.anaes_plan_proforma_informed_written_consent),
            anaes_plan_proforma_risks_benefits_alternatives_discussed: self.anaes_plan_proforma_risks_benefits_alternatives_discussed.apply(current.anaes_plan_proforma_risks_benefits_alternatives_discussed),
            anaes_plan_proforma_arrange_units_of_blood: self.anaes_plan_proforma_arrange_units_of_blood.apply(current.anaes_plan_proforma_arrange_units_of_blood),
            anaes_plan_proforma_arrange_post_op_icu: self.anaes_plan_proforma_arrange_post_op_icu.apply(current.anaes_plan_proforma_arrange_post_op_icu),
            anaes_plan_proforma_backup: self.anaes_plan_proforma_backup.apply(current.anaes_plan_proforma_backup),
            anaes_plan_proforma_do_investigations: self.anaes_plan_proforma_do_investigations.apply(current.anaes_plan_proforma_do_investigations),
            anaes_plan_proforma_do_special_orders: self.anaes_plan_proforma_do_special_orders.apply(current.anaes_plan_proforma_do_special_orders),
            anaes_plan_proforma_reviewed_high_risk_anaesthesia: self.anaes_plan_proforma_reviewed_high_risk_anaesthesia.apply(current.anaes_plan_proforma_reviewed_high_risk_anaesthesia),
            anaes_plan_proforma_reviewed_consent: self.anaes_plan_proforma_reviewed_consent.apply(current.anaes_plan_proforma_reviewed_consent),
            anaes_plan_proforma_consultant_anaesthesiologist_name: self.anaes_plan_proforma_consultant_anaesthesiologist_name.apply(current.anaes_plan_proforma_consultant_anaesthesiologist_name),
            anaes_plan_proforma_consultant_anaesthesiologist_signature: self.anaes_plan_proforma_consultant_anaesthesiologist_signature.apply(current.anaes_plan_proforma_consultant_anaesthesiologist_signature),
            previous_anaesthetic_issues: Some(self.previous_anaesthetic_issues.apply(current.previous_anaesthetic_issues)),
            previous_anaesthetic_issues_details: Some(self.previous_anaesthetic_issues_details.apply(current.previous_anaesthetic_issues_details)),
            family_history_anaesthetic_complications: Some(self.family_history_anaesthetic_complications.apply(current.family_history_anaesthetic_complications)),
            family_history_anaesthetic_complications_details: Some(self.family_history_anaesthetic_complications_details.apply(current.family_history_anaesthetic_complications_details)),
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
        .prefix("api/pre-anaesthesia-assessment/pre_anaesthesia_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
