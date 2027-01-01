#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pre_operative_assessment_by_patients::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub height: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub bmi: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub planned_procedure: String,
    #[validate(length(max = TEXT_MAX))]
    pub procedure_urgency: String,
    #[validate(length(max = TEXT_MAX))]
    pub status: String,
    #[validate(length(max = TEXT_MAX))]
    pub hypertension: String,
    #[validate(length(max = TEXT_MAX))]
    pub hypertension_controlled: String,
    #[validate(length(max = TEXT_MAX))]
    pub ischemic_heart_disease: String,
    #[validate(length(max = TEXT_MAX))]
    pub ihd_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub heart_failure: String,
    #[validate(length(max = TEXT_MAX))]
    pub heart_failure_nyha: String,
    #[validate(length(max = TEXT_MAX))]
    pub valvular_disease: String,
    #[validate(length(max = TEXT_MAX))]
    pub valvular_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub arrhythmia: String,
    #[validate(length(max = TEXT_MAX))]
    pub arrhythmia_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub pacemaker: String,
    #[validate(length(max = TEXT_MAX))]
    pub recent_mi: String,
    pub recent_mi_weeks: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub asthma: String,
    #[validate(length(max = TEXT_MAX))]
    pub asthma_frequency: String,
    #[validate(length(max = TEXT_MAX))]
    pub copd: String,
    #[validate(length(max = TEXT_MAX))]
    pub copd_severity: String,
    #[validate(length(max = TEXT_MAX))]
    pub osa: String,
    #[validate(length(max = TEXT_MAX))]
    pub osa_cpap: String,
    #[validate(length(max = TEXT_MAX))]
    pub smoking: String,
    pub smoking_pack_years: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub recent_urti: String,
    #[validate(length(max = TEXT_MAX))]
    pub ckd: String,
    #[validate(length(max = TEXT_MAX))]
    pub ckd_stage: String,
    #[validate(length(max = TEXT_MAX))]
    pub dialysis: String,
    #[validate(length(max = TEXT_MAX))]
    pub dialysis_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub liver_disease: String,
    #[validate(length(max = TEXT_MAX))]
    pub cirrhosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub child_pugh_score: String,
    #[validate(length(max = TEXT_MAX))]
    pub hepatitis: String,
    #[validate(length(max = TEXT_MAX))]
    pub hepatitis_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub diabetes: String,
    #[validate(length(max = TEXT_MAX))]
    pub diabetes_control: String,
    #[validate(length(max = TEXT_MAX))]
    pub diabetes_on_insulin: String,
    #[validate(length(max = TEXT_MAX))]
    pub thyroid_disease: String,
    #[validate(length(max = TEXT_MAX))]
    pub thyroid_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub adrenal_insufficiency: String,
    #[validate(length(max = TEXT_MAX))]
    pub stroke_or_tia: String,
    #[validate(length(max = TEXT_MAX))]
    pub stroke_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub epilepsy: String,
    #[validate(length(max = TEXT_MAX))]
    pub epilepsy_controlled: String,
    #[validate(length(max = TEXT_MAX))]
    pub neuromuscular_disease: String,
    #[validate(length(max = TEXT_MAX))]
    pub neuromuscular_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub raised_icp: String,
    #[validate(length(max = TEXT_MAX))]
    pub bleeding_disorder: String,
    #[validate(length(max = TEXT_MAX))]
    pub bleeding_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub on_anticoagulants: String,
    #[validate(length(max = TEXT_MAX))]
    pub anticoagulant_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub sickle_cell_disease: String,
    #[validate(length(max = TEXT_MAX))]
    pub sickle_cell_trait: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaemia: String,
    #[validate(length(max = TEXT_MAX))]
    pub rheumatoid_arthritis: String,
    #[validate(length(max = TEXT_MAX))]
    pub cervical_spine_issues: String,
    #[validate(length(max = TEXT_MAX))]
    pub limited_neck_movement: String,
    #[validate(length(max = TEXT_MAX))]
    pub limited_mouth_opening: String,
    #[validate(length(max = TEXT_MAX))]
    pub dental_issues: String,
    #[validate(length(max = TEXT_MAX))]
    pub dental_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub previous_difficult_airway: String,
    #[validate(length(max = TEXT_MAX))]
    pub mallampati_score: String,
    #[validate(length(max = TEXT_MAX))]
    pub gord: String,
    #[validate(length(max = TEXT_MAX))]
    pub hiatus_hernia: String,
    #[validate(length(max = TEXT_MAX))]
    pub nausea: String,
    #[validate(length(max = TEXT_MAX))]
    pub name: String,
    #[validate(length(max = TEXT_MAX))]
    pub dose: String,
    #[validate(length(max = TEXT_MAX))]
    pub frequency: String,
    pub sort_order: i32,
    #[validate(length(max = TEXT_MAX))]
    pub allergen: String,
    #[validate(length(max = TEXT_MAX))]
    pub reaction: String,
    #[validate(length(max = TEXT_MAX))]
    pub severity: String,
    pub allergy_sort_order: i32,
    #[validate(length(max = TEXT_MAX))]
    pub previous_anaesthesia: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaesthesia_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub anaesthesia_problem_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_mh_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_mh_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub ponv: String,
    #[validate(length(max = TEXT_MAX))]
    pub alcohol: String,
    pub alcohol_units_per_week: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub recreational_drugs: String,
    #[validate(length(max = TEXT_MAX))]
    pub drug_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub exercise_tolerance: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub estimated_mets: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub mobility_aids: String,
    #[validate(length(max = TEXT_MAX))]
    pub recent_decline: String,
    #[validate(length(max = TEXT_MAX))]
    pub possibly_pregnant: String,
    #[validate(length(max = TEXT_MAX))]
    pub pregnancy_confirmed: String,
    pub gestation_weeks: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub cancer_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub cancer_history_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub mrsa_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub recent_hospital_or_care_home_admission: String,
    #[validate(length(max = TEXT_MAX))]
    pub palpitations_or_blackouts: String,
    #[validate(length(max = TEXT_MAX))]
    pub heart_or_artery_surgery: String,
    #[validate(length(max = TEXT_MAX))]
    pub swollen_ankles: String,
    #[validate(length(max = TEXT_MAX))]
    pub snoring: String,
    #[validate(length(max = TEXT_MAX))]
    pub snoring_loud: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub collar_size_inches: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub daytime_sleepiness: String,
    #[validate(length(max = TEXT_MAX))]
    pub observed_apnoea_episodes: String,
    #[validate(length(max = TEXT_MAX))]
    pub urinary_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub urinary_catheter_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub prostate_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub personal_vte_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_vte_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub blood_transfusion_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub joint_or_arthritis_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub back_or_neck_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub skin_conditions: String,
    #[validate(length(max = TEXT_MAX))]
    pub pressure_sore_risk: String,
    #[validate(length(max = TEXT_MAX))]
    pub bowel_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub food_intolerances: String,
    #[validate(length(max = TEXT_MAX))]
    pub food_intolerances_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub blood_donor: String,
    #[validate(length(max = TEXT_MAX))]
    pub body_piercings: String,
    #[validate(length(max = TEXT_MAX))]
    pub hearing_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub vision_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub balance_issues: String,
    #[validate(length(max = TEXT_MAX))]
    pub contraceptive_or_hrt_use: String,
    #[validate(length(max = TEXT_MAX))]
    pub last_menstrual_period: String,
    #[validate(length(max = TEXT_MAX))]
    pub head_injury_requiring_hospitalisation: String,
    #[validate(length(max = TEXT_MAX))]
    pub memory_concerns: String,
    #[validate(length(max = TEXT_MAX))]
    pub dementia_diagnosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub depression_or_anxiety_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub depression_anxiety_impacts_daily_life: String,
    #[validate(length(max = TEXT_MAX))]
    pub depression_anxiety_seen_doctor: String,
    #[validate(length(max = TEXT_MAX))]
    pub learning_difficulties: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pre_operative_assessment_by_patients (patient_id, weight, \
            height, bmi, planned_procedure, procedure_urgency, status, hypertension, \
            hypertension_controlled, ischemic_heart_disease, ihd_details, heart_failure, \
            heart_failure_nyha, valvular_disease, valvular_details, arrhythmia, \
            arrhythmia_type, pacemaker, recent_mi, recent_mi_weeks, asthma, \
            asthma_frequency, copd, copd_severity, osa, osa_cpap, smoking, \
            smoking_pack_years, recent_urti, ckd, ckd_stage, dialysis, dialysis_type, \
            liver_disease, cirrhosis, child_pugh_score, hepatitis, hepatitis_type, \
            diabetes, diabetes_control, diabetes_on_insulin, thyroid_disease, \
            thyroid_type, adrenal_insufficiency, stroke_or_tia, stroke_details, \
            epilepsy, epilepsy_controlled, neuromuscular_disease, neuromuscular_details, \
            raised_icp, bleeding_disorder, bleeding_details, on_anticoagulants, \
            anticoagulant_type, sickle_cell_disease, sickle_cell_trait, anaemia, \
            rheumatoid_arthritis, cervical_spine_issues, limited_neck_movement, \
            limited_mouth_opening, dental_issues, dental_details, \
            previous_difficult_airway, mallampati_score, gord, hiatus_hernia, nausea, \
            name, dose, frequency, sort_order, allergen, reaction, severity, \
            allergy_sort_order, previous_anaesthesia, anaesthesia_problems, \
            anaesthesia_problem_details, family_mh_history, family_mh_details, ponv, \
            alcohol, alcohol_units_per_week, recreational_drugs, drug_details, \
            exercise_tolerance, estimated_mets, mobility_aids, recent_decline, \
            possibly_pregnant, pregnancy_confirmed, gestation_weeks, cancer_history, \
            cancer_history_details, mrsa_history, \
            recent_hospital_or_care_home_admission, palpitations_or_blackouts, \
            heart_or_artery_surgery, swollen_ankles, snoring, snoring_loud, \
            collar_size_inches, daytime_sleepiness, observed_apnoea_episodes, \
            urinary_symptoms, urinary_catheter_history, prostate_problems, \
            personal_vte_history, family_vte_history, blood_transfusion_history, \
            joint_or_arthritis_problems, back_or_neck_problems, skin_conditions, \
            pressure_sore_risk, bowel_problems, food_intolerances, \
            food_intolerances_details, blood_donor, body_piercings, hearing_problems, \
            vision_problems, balance_issues, contraceptive_or_hrt_use, \
            last_menstrual_period, head_injury_requiring_hospitalisation, \
            memory_concerns, dementia_diagnosis, depression_or_anxiety_history, \
            depression_anxiety_impacts_daily_life, depression_anxiety_seen_doctor, \
            learning_difficulties) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, \
            $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, \
            $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, \
            $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, $71, \
            $72, $73, $74, $75, $76, $77, $78, $79, $80, $81, $82, $83, $84, $85, $86, \
            $87, $88, $89, $90, $91, $92, $93, $94, $95, $96, $97, $98, $99, $100, $101, \
            $102, $103, $104, $105, $106, $107, $108, $109, $110, $111, $112, $113, \
            $114, $115, $116, $117, $118, $119, $120, $121, $122, $123, $124, $125, \
            $126, $127, $128, $129, $130, $131, $132, $133) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.weight)
        .bind(self.height)
        .bind(self.bmi)
        .bind(&self.planned_procedure)
        .bind(&self.procedure_urgency)
        .bind(&self.status)
        .bind(&self.hypertension)
        .bind(&self.hypertension_controlled)
        .bind(&self.ischemic_heart_disease)
        .bind(&self.ihd_details)
        .bind(&self.heart_failure)
        .bind(&self.heart_failure_nyha)
        .bind(&self.valvular_disease)
        .bind(&self.valvular_details)
        .bind(&self.arrhythmia)
        .bind(&self.arrhythmia_type)
        .bind(&self.pacemaker)
        .bind(&self.recent_mi)
        .bind(self.recent_mi_weeks)
        .bind(&self.asthma)
        .bind(&self.asthma_frequency)
        .bind(&self.copd)
        .bind(&self.copd_severity)
        .bind(&self.osa)
        .bind(&self.osa_cpap)
        .bind(&self.smoking)
        .bind(self.smoking_pack_years)
        .bind(&self.recent_urti)
        .bind(&self.ckd)
        .bind(&self.ckd_stage)
        .bind(&self.dialysis)
        .bind(&self.dialysis_type)
        .bind(&self.liver_disease)
        .bind(&self.cirrhosis)
        .bind(&self.child_pugh_score)
        .bind(&self.hepatitis)
        .bind(&self.hepatitis_type)
        .bind(&self.diabetes)
        .bind(&self.diabetes_control)
        .bind(&self.diabetes_on_insulin)
        .bind(&self.thyroid_disease)
        .bind(&self.thyroid_type)
        .bind(&self.adrenal_insufficiency)
        .bind(&self.stroke_or_tia)
        .bind(&self.stroke_details)
        .bind(&self.epilepsy)
        .bind(&self.epilepsy_controlled)
        .bind(&self.neuromuscular_disease)
        .bind(&self.neuromuscular_details)
        .bind(&self.raised_icp)
        .bind(&self.bleeding_disorder)
        .bind(&self.bleeding_details)
        .bind(&self.on_anticoagulants)
        .bind(&self.anticoagulant_type)
        .bind(&self.sickle_cell_disease)
        .bind(&self.sickle_cell_trait)
        .bind(&self.anaemia)
        .bind(&self.rheumatoid_arthritis)
        .bind(&self.cervical_spine_issues)
        .bind(&self.limited_neck_movement)
        .bind(&self.limited_mouth_opening)
        .bind(&self.dental_issues)
        .bind(&self.dental_details)
        .bind(&self.previous_difficult_airway)
        .bind(&self.mallampati_score)
        .bind(&self.gord)
        .bind(&self.hiatus_hernia)
        .bind(&self.nausea)
        .bind(&self.name)
        .bind(&self.dose)
        .bind(&self.frequency)
        .bind(self.sort_order)
        .bind(&self.allergen)
        .bind(&self.reaction)
        .bind(&self.severity)
        .bind(self.allergy_sort_order)
        .bind(&self.previous_anaesthesia)
        .bind(&self.anaesthesia_problems)
        .bind(&self.anaesthesia_problem_details)
        .bind(&self.family_mh_history)
        .bind(&self.family_mh_details)
        .bind(&self.ponv)
        .bind(&self.alcohol)
        .bind(self.alcohol_units_per_week)
        .bind(&self.recreational_drugs)
        .bind(&self.drug_details)
        .bind(&self.exercise_tolerance)
        .bind(self.estimated_mets)
        .bind(&self.mobility_aids)
        .bind(&self.recent_decline)
        .bind(&self.possibly_pregnant)
        .bind(&self.pregnancy_confirmed)
        .bind(self.gestation_weeks)
        .bind(&self.cancer_history)
        .bind(&self.cancer_history_details)
        .bind(&self.mrsa_history)
        .bind(&self.recent_hospital_or_care_home_admission)
        .bind(&self.palpitations_or_blackouts)
        .bind(&self.heart_or_artery_surgery)
        .bind(&self.swollen_ankles)
        .bind(&self.snoring)
        .bind(&self.snoring_loud)
        .bind(self.collar_size_inches)
        .bind(&self.daytime_sleepiness)
        .bind(&self.observed_apnoea_episodes)
        .bind(&self.urinary_symptoms)
        .bind(&self.urinary_catheter_history)
        .bind(&self.prostate_problems)
        .bind(&self.personal_vte_history)
        .bind(&self.family_vte_history)
        .bind(&self.blood_transfusion_history)
        .bind(&self.joint_or_arthritis_problems)
        .bind(&self.back_or_neck_problems)
        .bind(&self.skin_conditions)
        .bind(&self.pressure_sore_risk)
        .bind(&self.bowel_problems)
        .bind(&self.food_intolerances)
        .bind(&self.food_intolerances_details)
        .bind(&self.blood_donor)
        .bind(&self.body_piercings)
        .bind(&self.hearing_problems)
        .bind(&self.vision_problems)
        .bind(&self.balance_issues)
        .bind(&self.contraceptive_or_hrt_use)
        .bind(&self.last_menstrual_period)
        .bind(&self.head_injury_requiring_hospitalisation)
        .bind(&self.memory_concerns)
        .bind(&self.dementia_diagnosis)
        .bind(&self.depression_or_anxiety_history)
        .bind(&self.depression_anxiety_impacts_daily_life)
        .bind(&self.depression_anxiety_seen_doctor)
        .bind(&self.learning_difficulties)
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
            "UPDATE pre_operative_assessment_by_patients SET patient_id = $2, weight = \
            $3, height = $4, bmi = $5, planned_procedure = $6, procedure_urgency = $7, \
            status = $8, hypertension = $9, hypertension_controlled = $10, \
            ischemic_heart_disease = $11, ihd_details = $12, heart_failure = $13, \
            heart_failure_nyha = $14, valvular_disease = $15, valvular_details = $16, \
            arrhythmia = $17, arrhythmia_type = $18, pacemaker = $19, recent_mi = $20, \
            recent_mi_weeks = $21, asthma = $22, asthma_frequency = $23, copd = $24, \
            copd_severity = $25, osa = $26, osa_cpap = $27, smoking = $28, \
            smoking_pack_years = $29, recent_urti = $30, ckd = $31, ckd_stage = $32, \
            dialysis = $33, dialysis_type = $34, liver_disease = $35, cirrhosis = $36, \
            child_pugh_score = $37, hepatitis = $38, hepatitis_type = $39, diabetes = \
            $40, diabetes_control = $41, diabetes_on_insulin = $42, thyroid_disease = \
            $43, thyroid_type = $44, adrenal_insufficiency = $45, stroke_or_tia = $46, \
            stroke_details = $47, epilepsy = $48, epilepsy_controlled = $49, \
            neuromuscular_disease = $50, neuromuscular_details = $51, raised_icp = $52, \
            bleeding_disorder = $53, bleeding_details = $54, on_anticoagulants = $55, \
            anticoagulant_type = $56, sickle_cell_disease = $57, sickle_cell_trait = \
            $58, anaemia = $59, rheumatoid_arthritis = $60, cervical_spine_issues = $61, \
            limited_neck_movement = $62, limited_mouth_opening = $63, dental_issues = \
            $64, dental_details = $65, previous_difficult_airway = $66, mallampati_score \
            = $67, gord = $68, hiatus_hernia = $69, nausea = $70, name = $71, dose = \
            $72, frequency = $73, sort_order = $74, allergen = $75, reaction = $76, \
            severity = $77, allergy_sort_order = $78, previous_anaesthesia = $79, \
            anaesthesia_problems = $80, anaesthesia_problem_details = $81, \
            family_mh_history = $82, family_mh_details = $83, ponv = $84, alcohol = $85, \
            alcohol_units_per_week = $86, recreational_drugs = $87, drug_details = $88, \
            exercise_tolerance = $89, estimated_mets = $90, mobility_aids = $91, \
            recent_decline = $92, possibly_pregnant = $93, pregnancy_confirmed = $94, \
            gestation_weeks = $95, cancer_history = $96, cancer_history_details = $97, \
            mrsa_history = $98, recent_hospital_or_care_home_admission = $99, \
            palpitations_or_blackouts = $100, heart_or_artery_surgery = $101, \
            swollen_ankles = $102, snoring = $103, snoring_loud = $104, \
            collar_size_inches = $105, daytime_sleepiness = $106, \
            observed_apnoea_episodes = $107, urinary_symptoms = $108, \
            urinary_catheter_history = $109, prostate_problems = $110, \
            personal_vte_history = $111, family_vte_history = $112, \
            blood_transfusion_history = $113, joint_or_arthritis_problems = $114, \
            back_or_neck_problems = $115, skin_conditions = $116, pressure_sore_risk = \
            $117, bowel_problems = $118, food_intolerances = $119, \
            food_intolerances_details = $120, blood_donor = $121, body_piercings = $122, \
            hearing_problems = $123, vision_problems = $124, balance_issues = $125, \
            contraceptive_or_hrt_use = $126, last_menstrual_period = $127, \
            head_injury_requiring_hospitalisation = $128, memory_concerns = $129, \
            dementia_diagnosis = $130, depression_or_anxiety_history = $131, \
            depression_anxiety_impacts_daily_life = $132, depression_anxiety_seen_doctor \
            = $133, learning_difficulties = $134, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($135::timestamptz IS NULL OR updated_at = $135) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.weight)
        .bind(self.height)
        .bind(self.bmi)
        .bind(&self.planned_procedure)
        .bind(&self.procedure_urgency)
        .bind(&self.status)
        .bind(&self.hypertension)
        .bind(&self.hypertension_controlled)
        .bind(&self.ischemic_heart_disease)
        .bind(&self.ihd_details)
        .bind(&self.heart_failure)
        .bind(&self.heart_failure_nyha)
        .bind(&self.valvular_disease)
        .bind(&self.valvular_details)
        .bind(&self.arrhythmia)
        .bind(&self.arrhythmia_type)
        .bind(&self.pacemaker)
        .bind(&self.recent_mi)
        .bind(self.recent_mi_weeks)
        .bind(&self.asthma)
        .bind(&self.asthma_frequency)
        .bind(&self.copd)
        .bind(&self.copd_severity)
        .bind(&self.osa)
        .bind(&self.osa_cpap)
        .bind(&self.smoking)
        .bind(self.smoking_pack_years)
        .bind(&self.recent_urti)
        .bind(&self.ckd)
        .bind(&self.ckd_stage)
        .bind(&self.dialysis)
        .bind(&self.dialysis_type)
        .bind(&self.liver_disease)
        .bind(&self.cirrhosis)
        .bind(&self.child_pugh_score)
        .bind(&self.hepatitis)
        .bind(&self.hepatitis_type)
        .bind(&self.diabetes)
        .bind(&self.diabetes_control)
        .bind(&self.diabetes_on_insulin)
        .bind(&self.thyroid_disease)
        .bind(&self.thyroid_type)
        .bind(&self.adrenal_insufficiency)
        .bind(&self.stroke_or_tia)
        .bind(&self.stroke_details)
        .bind(&self.epilepsy)
        .bind(&self.epilepsy_controlled)
        .bind(&self.neuromuscular_disease)
        .bind(&self.neuromuscular_details)
        .bind(&self.raised_icp)
        .bind(&self.bleeding_disorder)
        .bind(&self.bleeding_details)
        .bind(&self.on_anticoagulants)
        .bind(&self.anticoagulant_type)
        .bind(&self.sickle_cell_disease)
        .bind(&self.sickle_cell_trait)
        .bind(&self.anaemia)
        .bind(&self.rheumatoid_arthritis)
        .bind(&self.cervical_spine_issues)
        .bind(&self.limited_neck_movement)
        .bind(&self.limited_mouth_opening)
        .bind(&self.dental_issues)
        .bind(&self.dental_details)
        .bind(&self.previous_difficult_airway)
        .bind(&self.mallampati_score)
        .bind(&self.gord)
        .bind(&self.hiatus_hernia)
        .bind(&self.nausea)
        .bind(&self.name)
        .bind(&self.dose)
        .bind(&self.frequency)
        .bind(self.sort_order)
        .bind(&self.allergen)
        .bind(&self.reaction)
        .bind(&self.severity)
        .bind(self.allergy_sort_order)
        .bind(&self.previous_anaesthesia)
        .bind(&self.anaesthesia_problems)
        .bind(&self.anaesthesia_problem_details)
        .bind(&self.family_mh_history)
        .bind(&self.family_mh_details)
        .bind(&self.ponv)
        .bind(&self.alcohol)
        .bind(self.alcohol_units_per_week)
        .bind(&self.recreational_drugs)
        .bind(&self.drug_details)
        .bind(&self.exercise_tolerance)
        .bind(self.estimated_mets)
        .bind(&self.mobility_aids)
        .bind(&self.recent_decline)
        .bind(&self.possibly_pregnant)
        .bind(&self.pregnancy_confirmed)
        .bind(self.gestation_weeks)
        .bind(&self.cancer_history)
        .bind(&self.cancer_history_details)
        .bind(&self.mrsa_history)
        .bind(&self.recent_hospital_or_care_home_admission)
        .bind(&self.palpitations_or_blackouts)
        .bind(&self.heart_or_artery_surgery)
        .bind(&self.swollen_ankles)
        .bind(&self.snoring)
        .bind(&self.snoring_loud)
        .bind(self.collar_size_inches)
        .bind(&self.daytime_sleepiness)
        .bind(&self.observed_apnoea_episodes)
        .bind(&self.urinary_symptoms)
        .bind(&self.urinary_catheter_history)
        .bind(&self.prostate_problems)
        .bind(&self.personal_vte_history)
        .bind(&self.family_vte_history)
        .bind(&self.blood_transfusion_history)
        .bind(&self.joint_or_arthritis_problems)
        .bind(&self.back_or_neck_problems)
        .bind(&self.skin_conditions)
        .bind(&self.pressure_sore_risk)
        .bind(&self.bowel_problems)
        .bind(&self.food_intolerances)
        .bind(&self.food_intolerances_details)
        .bind(&self.blood_donor)
        .bind(&self.body_piercings)
        .bind(&self.hearing_problems)
        .bind(&self.vision_problems)
        .bind(&self.balance_issues)
        .bind(&self.contraceptive_or_hrt_use)
        .bind(&self.last_menstrual_period)
        .bind(&self.head_injury_requiring_hospitalisation)
        .bind(&self.memory_concerns)
        .bind(&self.dementia_diagnosis)
        .bind(&self.depression_or_anxiety_history)
        .bind(&self.depression_anxiety_impacts_daily_life)
        .bind(&self.depression_anxiety_seen_doctor)
        .bind(&self.learning_difficulties)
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
    pub weight: PatchNullable<f64>,
    #[serde(default)]
    pub height: PatchNullable<f64>,
    #[serde(default)]
    pub bmi: PatchNullable<f64>,
    #[serde(default)]
    pub planned_procedure: PatchValue<String>,
    #[serde(default)]
    pub procedure_urgency: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub hypertension: PatchValue<String>,
    #[serde(default)]
    pub hypertension_controlled: PatchValue<String>,
    #[serde(default)]
    pub ischemic_heart_disease: PatchValue<String>,
    #[serde(default)]
    pub ihd_details: PatchValue<String>,
    #[serde(default)]
    pub heart_failure: PatchValue<String>,
    #[serde(default)]
    pub heart_failure_nyha: PatchValue<String>,
    #[serde(default)]
    pub valvular_disease: PatchValue<String>,
    #[serde(default)]
    pub valvular_details: PatchValue<String>,
    #[serde(default)]
    pub arrhythmia: PatchValue<String>,
    #[serde(default)]
    pub arrhythmia_type: PatchValue<String>,
    #[serde(default)]
    pub pacemaker: PatchValue<String>,
    #[serde(default)]
    pub recent_mi: PatchValue<String>,
    #[serde(default)]
    pub recent_mi_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub asthma: PatchValue<String>,
    #[serde(default)]
    pub asthma_frequency: PatchValue<String>,
    #[serde(default)]
    pub copd: PatchValue<String>,
    #[serde(default)]
    pub copd_severity: PatchValue<String>,
    #[serde(default)]
    pub osa: PatchValue<String>,
    #[serde(default)]
    pub osa_cpap: PatchValue<String>,
    #[serde(default)]
    pub smoking: PatchValue<String>,
    #[serde(default)]
    pub smoking_pack_years: PatchNullable<i32>,
    #[serde(default)]
    pub recent_urti: PatchValue<String>,
    #[serde(default)]
    pub ckd: PatchValue<String>,
    #[serde(default)]
    pub ckd_stage: PatchValue<String>,
    #[serde(default)]
    pub dialysis: PatchValue<String>,
    #[serde(default)]
    pub dialysis_type: PatchValue<String>,
    #[serde(default)]
    pub liver_disease: PatchValue<String>,
    #[serde(default)]
    pub cirrhosis: PatchValue<String>,
    #[serde(default)]
    pub child_pugh_score: PatchValue<String>,
    #[serde(default)]
    pub hepatitis: PatchValue<String>,
    #[serde(default)]
    pub hepatitis_type: PatchValue<String>,
    #[serde(default)]
    pub diabetes: PatchValue<String>,
    #[serde(default)]
    pub diabetes_control: PatchValue<String>,
    #[serde(default)]
    pub diabetes_on_insulin: PatchValue<String>,
    #[serde(default)]
    pub thyroid_disease: PatchValue<String>,
    #[serde(default)]
    pub thyroid_type: PatchValue<String>,
    #[serde(default)]
    pub adrenal_insufficiency: PatchValue<String>,
    #[serde(default)]
    pub stroke_or_tia: PatchValue<String>,
    #[serde(default)]
    pub stroke_details: PatchValue<String>,
    #[serde(default)]
    pub epilepsy: PatchValue<String>,
    #[serde(default)]
    pub epilepsy_controlled: PatchValue<String>,
    #[serde(default)]
    pub neuromuscular_disease: PatchValue<String>,
    #[serde(default)]
    pub neuromuscular_details: PatchValue<String>,
    #[serde(default)]
    pub raised_icp: PatchValue<String>,
    #[serde(default)]
    pub bleeding_disorder: PatchValue<String>,
    #[serde(default)]
    pub bleeding_details: PatchValue<String>,
    #[serde(default)]
    pub on_anticoagulants: PatchValue<String>,
    #[serde(default)]
    pub anticoagulant_type: PatchValue<String>,
    #[serde(default)]
    pub sickle_cell_disease: PatchValue<String>,
    #[serde(default)]
    pub sickle_cell_trait: PatchValue<String>,
    #[serde(default)]
    pub anaemia: PatchValue<String>,
    #[serde(default)]
    pub rheumatoid_arthritis: PatchValue<String>,
    #[serde(default)]
    pub cervical_spine_issues: PatchValue<String>,
    #[serde(default)]
    pub limited_neck_movement: PatchValue<String>,
    #[serde(default)]
    pub limited_mouth_opening: PatchValue<String>,
    #[serde(default)]
    pub dental_issues: PatchValue<String>,
    #[serde(default)]
    pub dental_details: PatchValue<String>,
    #[serde(default)]
    pub previous_difficult_airway: PatchValue<String>,
    #[serde(default)]
    pub mallampati_score: PatchValue<String>,
    #[serde(default)]
    pub gord: PatchValue<String>,
    #[serde(default)]
    pub hiatus_hernia: PatchValue<String>,
    #[serde(default)]
    pub nausea: PatchValue<String>,
    #[serde(default)]
    pub name: PatchValue<String>,
    #[serde(default)]
    pub dose: PatchValue<String>,
    #[serde(default)]
    pub frequency: PatchValue<String>,
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
    #[serde(default)]
    pub allergen: PatchValue<String>,
    #[serde(default)]
    pub reaction: PatchValue<String>,
    #[serde(default)]
    pub severity: PatchValue<String>,
    #[serde(default)]
    pub allergy_sort_order: PatchValue<i32>,
    #[serde(default)]
    pub previous_anaesthesia: PatchValue<String>,
    #[serde(default)]
    pub anaesthesia_problems: PatchValue<String>,
    #[serde(default)]
    pub anaesthesia_problem_details: PatchValue<String>,
    #[serde(default)]
    pub family_mh_history: PatchValue<String>,
    #[serde(default)]
    pub family_mh_details: PatchValue<String>,
    #[serde(default)]
    pub ponv: PatchValue<String>,
    #[serde(default)]
    pub alcohol: PatchValue<String>,
    #[serde(default)]
    pub alcohol_units_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub recreational_drugs: PatchValue<String>,
    #[serde(default)]
    pub drug_details: PatchValue<String>,
    #[serde(default)]
    pub exercise_tolerance: PatchValue<String>,
    #[serde(default)]
    pub estimated_mets: PatchNullable<f64>,
    #[serde(default)]
    pub mobility_aids: PatchValue<String>,
    #[serde(default)]
    pub recent_decline: PatchValue<String>,
    #[serde(default)]
    pub possibly_pregnant: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_confirmed: PatchValue<String>,
    #[serde(default)]
    pub gestation_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub cancer_history: PatchValue<String>,
    #[serde(default)]
    pub cancer_history_details: PatchValue<String>,
    #[serde(default)]
    pub mrsa_history: PatchValue<String>,
    #[serde(default)]
    pub recent_hospital_or_care_home_admission: PatchValue<String>,
    #[serde(default)]
    pub palpitations_or_blackouts: PatchValue<String>,
    #[serde(default)]
    pub heart_or_artery_surgery: PatchValue<String>,
    #[serde(default)]
    pub swollen_ankles: PatchValue<String>,
    #[serde(default)]
    pub snoring: PatchValue<String>,
    #[serde(default)]
    pub snoring_loud: PatchValue<String>,
    #[serde(default)]
    pub collar_size_inches: PatchNullable<f64>,
    #[serde(default)]
    pub daytime_sleepiness: PatchValue<String>,
    #[serde(default)]
    pub observed_apnoea_episodes: PatchValue<String>,
    #[serde(default)]
    pub urinary_symptoms: PatchValue<String>,
    #[serde(default)]
    pub urinary_catheter_history: PatchValue<String>,
    #[serde(default)]
    pub prostate_problems: PatchValue<String>,
    #[serde(default)]
    pub personal_vte_history: PatchValue<String>,
    #[serde(default)]
    pub family_vte_history: PatchValue<String>,
    #[serde(default)]
    pub blood_transfusion_history: PatchValue<String>,
    #[serde(default)]
    pub joint_or_arthritis_problems: PatchValue<String>,
    #[serde(default)]
    pub back_or_neck_problems: PatchValue<String>,
    #[serde(default)]
    pub skin_conditions: PatchValue<String>,
    #[serde(default)]
    pub pressure_sore_risk: PatchValue<String>,
    #[serde(default)]
    pub bowel_problems: PatchValue<String>,
    #[serde(default)]
    pub food_intolerances: PatchValue<String>,
    #[serde(default)]
    pub food_intolerances_details: PatchValue<String>,
    #[serde(default)]
    pub blood_donor: PatchValue<String>,
    #[serde(default)]
    pub body_piercings: PatchValue<String>,
    #[serde(default)]
    pub hearing_problems: PatchValue<String>,
    #[serde(default)]
    pub vision_problems: PatchValue<String>,
    #[serde(default)]
    pub balance_issues: PatchValue<String>,
    #[serde(default)]
    pub contraceptive_or_hrt_use: PatchValue<String>,
    #[serde(default)]
    pub last_menstrual_period: PatchValue<String>,
    #[serde(default)]
    pub head_injury_requiring_hospitalisation: PatchValue<String>,
    #[serde(default)]
    pub memory_concerns: PatchValue<String>,
    #[serde(default)]
    pub dementia_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub depression_or_anxiety_history: PatchValue<String>,
    #[serde(default)]
    pub depression_anxiety_impacts_daily_life: PatchValue<String>,
    #[serde(default)]
    pub depression_anxiety_seen_doctor: PatchValue<String>,
    #[serde(default)]
    pub learning_difficulties: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            weight: self.weight.apply(current.weight),
            height: self.height.apply(current.height),
            bmi: self.bmi.apply(current.bmi),
            planned_procedure: self.planned_procedure.apply(current.planned_procedure),
            procedure_urgency: self.procedure_urgency.apply(current.procedure_urgency),
            status: self.status.apply(current.status),
            hypertension: self.hypertension.apply(current.hypertension),
            hypertension_controlled: self.hypertension_controlled.apply(current.hypertension_controlled),
            ischemic_heart_disease: self.ischemic_heart_disease.apply(current.ischemic_heart_disease),
            ihd_details: self.ihd_details.apply(current.ihd_details),
            heart_failure: self.heart_failure.apply(current.heart_failure),
            heart_failure_nyha: self.heart_failure_nyha.apply(current.heart_failure_nyha),
            valvular_disease: self.valvular_disease.apply(current.valvular_disease),
            valvular_details: self.valvular_details.apply(current.valvular_details),
            arrhythmia: self.arrhythmia.apply(current.arrhythmia),
            arrhythmia_type: self.arrhythmia_type.apply(current.arrhythmia_type),
            pacemaker: self.pacemaker.apply(current.pacemaker),
            recent_mi: self.recent_mi.apply(current.recent_mi),
            recent_mi_weeks: self.recent_mi_weeks.apply(current.recent_mi_weeks),
            asthma: self.asthma.apply(current.asthma),
            asthma_frequency: self.asthma_frequency.apply(current.asthma_frequency),
            copd: self.copd.apply(current.copd),
            copd_severity: self.copd_severity.apply(current.copd_severity),
            osa: self.osa.apply(current.osa),
            osa_cpap: self.osa_cpap.apply(current.osa_cpap),
            smoking: self.smoking.apply(current.smoking),
            smoking_pack_years: self.smoking_pack_years.apply(current.smoking_pack_years),
            recent_urti: self.recent_urti.apply(current.recent_urti),
            ckd: self.ckd.apply(current.ckd),
            ckd_stage: self.ckd_stage.apply(current.ckd_stage),
            dialysis: self.dialysis.apply(current.dialysis),
            dialysis_type: self.dialysis_type.apply(current.dialysis_type),
            liver_disease: self.liver_disease.apply(current.liver_disease),
            cirrhosis: self.cirrhosis.apply(current.cirrhosis),
            child_pugh_score: self.child_pugh_score.apply(current.child_pugh_score),
            hepatitis: self.hepatitis.apply(current.hepatitis),
            hepatitis_type: self.hepatitis_type.apply(current.hepatitis_type),
            diabetes: self.diabetes.apply(current.diabetes),
            diabetes_control: self.diabetes_control.apply(current.diabetes_control),
            diabetes_on_insulin: self.diabetes_on_insulin.apply(current.diabetes_on_insulin),
            thyroid_disease: self.thyroid_disease.apply(current.thyroid_disease),
            thyroid_type: self.thyroid_type.apply(current.thyroid_type),
            adrenal_insufficiency: self.adrenal_insufficiency.apply(current.adrenal_insufficiency),
            stroke_or_tia: self.stroke_or_tia.apply(current.stroke_or_tia),
            stroke_details: self.stroke_details.apply(current.stroke_details),
            epilepsy: self.epilepsy.apply(current.epilepsy),
            epilepsy_controlled: self.epilepsy_controlled.apply(current.epilepsy_controlled),
            neuromuscular_disease: self.neuromuscular_disease.apply(current.neuromuscular_disease),
            neuromuscular_details: self.neuromuscular_details.apply(current.neuromuscular_details),
            raised_icp: self.raised_icp.apply(current.raised_icp),
            bleeding_disorder: self.bleeding_disorder.apply(current.bleeding_disorder),
            bleeding_details: self.bleeding_details.apply(current.bleeding_details),
            on_anticoagulants: self.on_anticoagulants.apply(current.on_anticoagulants),
            anticoagulant_type: self.anticoagulant_type.apply(current.anticoagulant_type),
            sickle_cell_disease: self.sickle_cell_disease.apply(current.sickle_cell_disease),
            sickle_cell_trait: self.sickle_cell_trait.apply(current.sickle_cell_trait),
            anaemia: self.anaemia.apply(current.anaemia),
            rheumatoid_arthritis: self.rheumatoid_arthritis.apply(current.rheumatoid_arthritis),
            cervical_spine_issues: self.cervical_spine_issues.apply(current.cervical_spine_issues),
            limited_neck_movement: self.limited_neck_movement.apply(current.limited_neck_movement),
            limited_mouth_opening: self.limited_mouth_opening.apply(current.limited_mouth_opening),
            dental_issues: self.dental_issues.apply(current.dental_issues),
            dental_details: self.dental_details.apply(current.dental_details),
            previous_difficult_airway: self.previous_difficult_airway.apply(current.previous_difficult_airway),
            mallampati_score: self.mallampati_score.apply(current.mallampati_score),
            gord: self.gord.apply(current.gord),
            hiatus_hernia: self.hiatus_hernia.apply(current.hiatus_hernia),
            nausea: self.nausea.apply(current.nausea),
            name: self.name.apply(current.name),
            dose: self.dose.apply(current.dose),
            frequency: self.frequency.apply(current.frequency),
            sort_order: self.sort_order.apply(current.sort_order),
            allergen: self.allergen.apply(current.allergen),
            reaction: self.reaction.apply(current.reaction),
            severity: self.severity.apply(current.severity),
            allergy_sort_order: self.allergy_sort_order.apply(current.allergy_sort_order),
            previous_anaesthesia: self.previous_anaesthesia.apply(current.previous_anaesthesia),
            anaesthesia_problems: self.anaesthesia_problems.apply(current.anaesthesia_problems),
            anaesthesia_problem_details: self.anaesthesia_problem_details.apply(current.anaesthesia_problem_details),
            family_mh_history: self.family_mh_history.apply(current.family_mh_history),
            family_mh_details: self.family_mh_details.apply(current.family_mh_details),
            ponv: self.ponv.apply(current.ponv),
            alcohol: self.alcohol.apply(current.alcohol),
            alcohol_units_per_week: self.alcohol_units_per_week.apply(current.alcohol_units_per_week),
            recreational_drugs: self.recreational_drugs.apply(current.recreational_drugs),
            drug_details: self.drug_details.apply(current.drug_details),
            exercise_tolerance: self.exercise_tolerance.apply(current.exercise_tolerance),
            estimated_mets: self.estimated_mets.apply(current.estimated_mets),
            mobility_aids: self.mobility_aids.apply(current.mobility_aids),
            recent_decline: self.recent_decline.apply(current.recent_decline),
            possibly_pregnant: self.possibly_pregnant.apply(current.possibly_pregnant),
            pregnancy_confirmed: self.pregnancy_confirmed.apply(current.pregnancy_confirmed),
            gestation_weeks: self.gestation_weeks.apply(current.gestation_weeks),
            cancer_history: self.cancer_history.apply(current.cancer_history),
            cancer_history_details: self.cancer_history_details.apply(current.cancer_history_details),
            mrsa_history: self.mrsa_history.apply(current.mrsa_history),
            recent_hospital_or_care_home_admission: self.recent_hospital_or_care_home_admission.apply(current.recent_hospital_or_care_home_admission),
            palpitations_or_blackouts: self.palpitations_or_blackouts.apply(current.palpitations_or_blackouts),
            heart_or_artery_surgery: self.heart_or_artery_surgery.apply(current.heart_or_artery_surgery),
            swollen_ankles: self.swollen_ankles.apply(current.swollen_ankles),
            snoring: self.snoring.apply(current.snoring),
            snoring_loud: self.snoring_loud.apply(current.snoring_loud),
            collar_size_inches: self.collar_size_inches.apply(current.collar_size_inches),
            daytime_sleepiness: self.daytime_sleepiness.apply(current.daytime_sleepiness),
            observed_apnoea_episodes: self.observed_apnoea_episodes.apply(current.observed_apnoea_episodes),
            urinary_symptoms: self.urinary_symptoms.apply(current.urinary_symptoms),
            urinary_catheter_history: self.urinary_catheter_history.apply(current.urinary_catheter_history),
            prostate_problems: self.prostate_problems.apply(current.prostate_problems),
            personal_vte_history: self.personal_vte_history.apply(current.personal_vte_history),
            family_vte_history: self.family_vte_history.apply(current.family_vte_history),
            blood_transfusion_history: self.blood_transfusion_history.apply(current.blood_transfusion_history),
            joint_or_arthritis_problems: self.joint_or_arthritis_problems.apply(current.joint_or_arthritis_problems),
            back_or_neck_problems: self.back_or_neck_problems.apply(current.back_or_neck_problems),
            skin_conditions: self.skin_conditions.apply(current.skin_conditions),
            pressure_sore_risk: self.pressure_sore_risk.apply(current.pressure_sore_risk),
            bowel_problems: self.bowel_problems.apply(current.bowel_problems),
            food_intolerances: self.food_intolerances.apply(current.food_intolerances),
            food_intolerances_details: self.food_intolerances_details.apply(current.food_intolerances_details),
            blood_donor: self.blood_donor.apply(current.blood_donor),
            body_piercings: self.body_piercings.apply(current.body_piercings),
            hearing_problems: self.hearing_problems.apply(current.hearing_problems),
            vision_problems: self.vision_problems.apply(current.vision_problems),
            balance_issues: self.balance_issues.apply(current.balance_issues),
            contraceptive_or_hrt_use: self.contraceptive_or_hrt_use.apply(current.contraceptive_or_hrt_use),
            last_menstrual_period: self.last_menstrual_period.apply(current.last_menstrual_period),
            head_injury_requiring_hospitalisation: self.head_injury_requiring_hospitalisation.apply(current.head_injury_requiring_hospitalisation),
            memory_concerns: self.memory_concerns.apply(current.memory_concerns),
            dementia_diagnosis: self.dementia_diagnosis.apply(current.dementia_diagnosis),
            depression_or_anxiety_history: self.depression_or_anxiety_history.apply(current.depression_or_anxiety_history),
            depression_anxiety_impacts_daily_life: self.depression_anxiety_impacts_daily_life.apply(current.depression_anxiety_impacts_daily_life),
            depression_anxiety_seen_doctor: self.depression_anxiety_seen_doctor.apply(current.depression_anxiety_seen_doctor),
            learning_difficulties: self.learning_difficulties.apply(current.learning_difficulties),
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
        .prefix("api/pre-operative-assessment-by-patient/pre_operative_assessment_by_patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
