#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::dietic_assessments::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub dietitian_id: Uuid,
    pub status: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_time: Option<String>,
    pub site_name: String,
    pub service_name: String,
    pub setting: String,
    pub appointment_type: String,
    pub planned_duration_minutes: Option<i32>,
    pub interpreter_required: String,
    pub interpreter_language: String,
    pub referral_source: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    pub referral_reason: String,
    pub primary_condition: String,
    pub consent_to_record: String,
    pub accompanied_by: String,
    pub condition_diabetes: String,
    pub condition_coeliac: String,
    pub condition_inflammatory_bowel_disease: String,
    pub condition_chronic_kidney_disease: String,
    pub condition_liver_disease: String,
    pub condition_cancer: String,
    pub condition_cardiovascular_disease: String,
    pub condition_respiratory_disease: String,
    pub condition_stroke: String,
    pub condition_dementia: String,
    pub condition_eating_disorder: String,
    pub condition_other: String,
    pub recent_surgery: String,
    pub recent_surgery_type: String,
    #[validate(custom(function = "plausible_date"))]
    pub recent_surgery_date: Option<Date>,
    pub gastrointestinal_surgery: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_history: String,
    pub pregnancy_status: String,
    pub takes_prescription_medicines: String,
    pub takes_over_the_counter_medicines: String,
    pub takes_vitamin_supplements: String,
    pub takes_mineral_supplements: String,
    pub takes_herbal_products: String,
    pub takes_oral_nutritional_supplements: String,
    pub oral_nutritional_supplement_detail: String,
    pub enteral_nutrition: String,
    pub enteral_route: String,
    pub enteral_tube_problem: String,
    pub parenteral_nutrition: String,
    pub drug_nutrient_interaction: String,
    pub drug_nutrient_interaction_detail: String,
    pub medication_adherence: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_notes: String,
    pub measurement_method: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub height_as_cm: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_as_kg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub body_mass_index: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub mid_upper_arm_circumference_as_cm: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub calf_circumference_as_cm: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub waist_as_cm: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub usual_weight_as_kg: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_3_months_ago_as_kg: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_6_months_ago_as_kg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub weight_loss_percent: Option<f64>,
    pub weight_loss_is_intentional: String,
    pub weight_trend: String,
    pub clothes_or_jewellery_looser: String,
    pub oedema_present: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub oedema_adjustment_kg: Option<f64>,
    pub ascites_present: String,
    pub amputation_present: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub amputation_adjustment_percent: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub anthropometry_notes: String,
    #[validate(custom(function = "plausible_date"))]
    pub bloods_sample_date: Option<Date>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub albumin_g_per_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub c_reactive_protein_mg_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub haemoglobin_g_per_l: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub ferritin_ug_per_l: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub vitamin_b12_ng_per_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub folate_ug_per_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub vitamin_d_nmol_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub hba1c_mmol_per_mol: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub sodium_mmol_per_l: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub potassium_mmol_per_l: Option<f64>,
    #[validate(range(min = -9.99, max = 9.99))]
    pub magnesium_mmol_per_l: Option<f64>,
    #[validate(range(min = -9.99, max = 9.99))]
    pub phosphate_mmol_per_l: Option<f64>,
    #[validate(range(min = -9.99, max = 9.99))]
    pub corrected_calcium_mmol_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub urea_mmol_per_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub creatinine_umol_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub egfr_ml_per_min: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub alanine_aminotransferase_u_per_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub bilirubin_umol_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub total_cholesterol_mmol_per_l: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub triglycerides_mmol_per_l: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub biochemistry_notes: String,
    pub subcutaneous_fat_loss: String,
    pub muscle_wasting_temples: String,
    pub muscle_wasting_clavicles: String,
    pub muscle_wasting_quadriceps: String,
    pub muscle_wasting_severity: String,
    pub peripheral_oedema_severity: String,
    pub oral_health: String,
    pub dentition: String,
    pub chewing_ability: String,
    pub tongue_and_mucosa: String,
    pub skin_condition: String,
    pub hair_condition: String,
    pub nail_condition: String,
    pub pressure_ulcer_present: String,
    pub pressure_ulcer_category: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub hand_grip_strength_kg: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub physical_exam_notes: String,
    pub meals_per_day: Option<i32>,
    pub snacks_per_day: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub recall_breakfast: String,
    #[validate(length(max = TEXT_MAX))]
    pub recall_mid_morning: String,
    #[validate(length(max = TEXT_MAX))]
    pub recall_lunch: String,
    #[validate(length(max = TEXT_MAX))]
    pub recall_afternoon: String,
    #[validate(length(max = TEXT_MAX))]
    pub recall_dinner: String,
    #[validate(length(max = TEXT_MAX))]
    pub recall_evening: String,
    pub portion_size: String,
    pub appetite: String,
    pub appetite_score_0_10: Option<i32>,
    pub proportion_of_usual_intake_percent: Option<i32>,
    pub meals_out_per_week: Option<i32>,
    pub takeaways_per_week: Option<i32>,
    pub food_diary_completed: String,
    pub estimated_energy_intake_kcal: Option<i32>,
    pub estimated_protein_intake_g: Option<i32>,
    pub eats_alone: String,
    #[validate(length(max = TEXT_MAX))]
    pub dietary_recall_notes: String,
    pub fluid_intake_ml_per_day: Option<i32>,
    pub fluid_types: String,
    pub caffeinated_drinks_per_day: Option<i32>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub alcohol_units_per_week: Option<f64>,
    pub thickened_fluids: String,
    pub thickened_fluids_iddsi_level: String,
    pub hydration_signs: String,
    pub fluid_restriction: String,
    pub fluid_restriction_ml_per_day: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub hydration_notes: String,
    pub has_food_allergy: String,
    pub has_food_intolerance: String,
    #[validate(length(max = TEXT_MAX))]
    pub foods_avoided: String,
    pub avoidance_reason: String,
    #[validate(length(max = TEXT_MAX))]
    pub dislikes: String,
    pub therapeutic_diet: String,
    pub dietary_pattern: String,
    pub religious_or_cultural_requirement: String,
    pub fasting_practice: String,
    pub texture_modified_diet: String,
    pub texture_modified_iddsi_level: String,
    #[validate(length(max = TEXT_MAX))]
    pub preferences_notes: String,
    pub appetite_change: String,
    pub early_satiety: String,
    pub nausea: String,
    pub vomiting: String,
    pub dysphagia: String,
    pub dysphagia_screen_outcome: String,
    pub speech_and_language_therapy: String,
    pub reflux: String,
    pub abdominal_pain: String,
    pub bloating: String,
    pub bowel_frequency_per_week: Option<i32>,
    pub bristol_stool_type: String,
    pub constipation: String,
    pub diarrhoea: String,
    pub stoma_present: String,
    pub stoma_output_ml_per_day: Option<i32>,
    pub malabsorption_signs: String,
    #[validate(length(max = TEXT_MAX))]
    pub gastrointestinal_notes: String,
    pub living_situation: String,
    pub who_shops: String,
    pub who_cooks: String,
    pub cooking_skills: String,
    pub cooking_confidence_0_10: Option<i32>,
    pub has_cooker: String,
    pub has_fridge: String,
    pub has_freezer: String,
    pub has_microwave: String,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub food_budget_per_week: Option<f64>,
    pub worried_food_would_run_out: String,
    pub skipped_meals_for_money: String,
    pub uses_food_bank: String,
    pub access_to_shops: String,
    pub has_transport: String,
    pub work_pattern: String,
    pub meal_support: String,
    pub social_support: String,
    #[validate(length(max = TEXT_MAX))]
    pub environment_notes: String,
    pub activity_level: String,
    pub exercise_type: String,
    pub exercise_minutes_per_week: Option<i32>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub sedentary_hours_per_day: Option<f64>,
    pub mobility: String,
    pub falls_in_last_12_months: Option<i32>,
    pub sarcf_strength: Option<i32>,
    pub sarcf_walking: Option<i32>,
    pub sarcf_rising_from_chair: Option<i32>,
    pub sarcf_climbing_stairs: Option<i32>,
    pub sarcf_falls: Option<i32>,
    pub eats_independently: String,
    pub feeding_assistance_required: String,
    #[validate(length(max = TEXT_MAX))]
    pub function_notes: String,
    pub motivation_0_10: Option<i32>,
    pub stage_of_change: String,
    pub self_efficacy_0_10: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub previous_attempts: String,
    #[validate(length(max = TEXT_MAX))]
    pub barriers: String,
    pub scoff_make_yourself_sick: String,
    pub scoff_lost_control: String,
    pub scoff_lost_one_stone: String,
    pub scoff_believe_yourself_fat: String,
    pub scoff_food_dominates: String,
    pub mood: String,
    pub anxiety: String,
    pub cognitive_impairment: String,
    pub capacity_concern: String,
    pub safeguarding_concern: String,
    pub health_literacy: String,
    pub preferred_learning_style: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_goal_in_own_words: String,
    pub acutely_ill: String,
    pub no_nutritional_intake_over_5_days: String,
    pub days_of_negligible_intake: Option<i32>,
    pub nrs_2002_score: Option<i32>,
    pub energy_requirement_kcal: Option<i32>,
    pub protein_requirement_g: Option<i32>,
    pub fluid_requirement_ml: Option<i32>,
    pub requirement_equation: String,
    pub pes_problem: String,
    pub pes_etiology: String,
    pub pes_signs_symptoms: String,
    pub intervention_type: String,
    pub prescribed_supplement: String,
    pub prescribed_supplement_dose: String,
    pub texture_modification_plan: String,
    pub goal_1: String,
    pub goal_2: String,
    pub goal_3: String,
    #[validate(length(max = TEXT_MAX))]
    pub education_provided: String,
    #[validate(length(max = TEXT_MAX))]
    pub resources_given: String,
    #[validate(length(max = TEXT_MAX))]
    pub monitoring_indicators: String,
    pub review_interval_weeks: Option<i32>,
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
    pub onward_referral: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO dietic_assessments (patient_id, dietitian_id, status, \
            assessment_date, assessment_time, site_name, service_name, setting, \
            appointment_type, planned_duration_minutes, interpreter_required, \
            interpreter_language, referral_source, referral_date, referral_reason, \
            primary_condition, consent_to_record, accompanied_by, condition_diabetes, \
            condition_coeliac, condition_inflammatory_bowel_disease, \
            condition_chronic_kidney_disease, condition_liver_disease, condition_cancer, \
            condition_cardiovascular_disease, condition_respiratory_disease, \
            condition_stroke, condition_dementia, condition_eating_disorder, \
            condition_other, recent_surgery, recent_surgery_type, recent_surgery_date, \
            gastrointestinal_surgery, current_symptoms, family_history, \
            pregnancy_status, takes_prescription_medicines, \
            takes_over_the_counter_medicines, takes_vitamin_supplements, \
            takes_mineral_supplements, takes_herbal_products, \
            takes_oral_nutritional_supplements, oral_nutritional_supplement_detail, \
            enteral_nutrition, enteral_route, enteral_tube_problem, \
            parenteral_nutrition, drug_nutrient_interaction, \
            drug_nutrient_interaction_detail, medication_adherence, medication_notes, \
            measurement_method, height_as_cm, weight_as_kg, body_mass_index, \
            mid_upper_arm_circumference_as_cm, calf_circumference_as_cm, waist_as_cm, \
            usual_weight_as_kg, weight_3_months_ago_as_kg, weight_6_months_ago_as_kg, \
            weight_loss_percent, weight_loss_is_intentional, weight_trend, \
            clothes_or_jewellery_looser, oedema_present, oedema_adjustment_kg, \
            ascites_present, amputation_present, amputation_adjustment_percent, \
            anthropometry_notes, bloods_sample_date, albumin_g_per_l, \
            c_reactive_protein_mg_per_l, haemoglobin_g_per_l, ferritin_ug_per_l, \
            vitamin_b12_ng_per_l, folate_ug_per_l, vitamin_d_nmol_per_l, \
            hba1c_mmol_per_mol, sodium_mmol_per_l, potassium_mmol_per_l, \
            magnesium_mmol_per_l, phosphate_mmol_per_l, corrected_calcium_mmol_per_l, \
            urea_mmol_per_l, creatinine_umol_per_l, egfr_ml_per_min, \
            alanine_aminotransferase_u_per_l, bilirubin_umol_per_l, \
            total_cholesterol_mmol_per_l, triglycerides_mmol_per_l, biochemistry_notes, \
            subcutaneous_fat_loss, muscle_wasting_temples, muscle_wasting_clavicles, \
            muscle_wasting_quadriceps, muscle_wasting_severity, \
            peripheral_oedema_severity, oral_health, dentition, chewing_ability, \
            tongue_and_mucosa, skin_condition, hair_condition, nail_condition, \
            pressure_ulcer_present, pressure_ulcer_category, hand_grip_strength_kg, \
            physical_exam_notes, meals_per_day, snacks_per_day, recall_breakfast, \
            recall_mid_morning, recall_lunch, recall_afternoon, recall_dinner, \
            recall_evening, portion_size, appetite, appetite_score_0_10, \
            proportion_of_usual_intake_percent, meals_out_per_week, takeaways_per_week, \
            food_diary_completed, estimated_energy_intake_kcal, \
            estimated_protein_intake_g, eats_alone, dietary_recall_notes, \
            fluid_intake_ml_per_day, fluid_types, caffeinated_drinks_per_day, \
            alcohol_units_per_week, thickened_fluids, thickened_fluids_iddsi_level, \
            hydration_signs, fluid_restriction, fluid_restriction_ml_per_day, \
            hydration_notes, has_food_allergy, has_food_intolerance, foods_avoided, \
            avoidance_reason, dislikes, therapeutic_diet, dietary_pattern, \
            religious_or_cultural_requirement, fasting_practice, texture_modified_diet, \
            texture_modified_iddsi_level, preferences_notes, appetite_change, \
            early_satiety, nausea, vomiting, dysphagia, dysphagia_screen_outcome, \
            speech_and_language_therapy, reflux, abdominal_pain, bloating, \
            bowel_frequency_per_week, bristol_stool_type, constipation, diarrhoea, \
            stoma_present, stoma_output_ml_per_day, malabsorption_signs, \
            gastrointestinal_notes, living_situation, who_shops, who_cooks, \
            cooking_skills, cooking_confidence_0_10, has_cooker, has_fridge, \
            has_freezer, has_microwave, food_budget_per_week, \
            worried_food_would_run_out, skipped_meals_for_money, uses_food_bank, \
            access_to_shops, has_transport, work_pattern, meal_support, social_support, \
            environment_notes, activity_level, exercise_type, exercise_minutes_per_week, \
            sedentary_hours_per_day, mobility, falls_in_last_12_months, sarcf_strength, \
            sarcf_walking, sarcf_rising_from_chair, sarcf_climbing_stairs, sarcf_falls, \
            eats_independently, feeding_assistance_required, function_notes, \
            motivation_0_10, stage_of_change, self_efficacy_0_10, previous_attempts, \
            barriers, scoff_make_yourself_sick, scoff_lost_control, \
            scoff_lost_one_stone, scoff_believe_yourself_fat, scoff_food_dominates, \
            mood, anxiety, cognitive_impairment, capacity_concern, safeguarding_concern, \
            health_literacy, preferred_learning_style, patient_goal_in_own_words, \
            acutely_ill, no_nutritional_intake_over_5_days, days_of_negligible_intake, \
            nrs_2002_score, energy_requirement_kcal, protein_requirement_g, \
            fluid_requirement_ml, requirement_equation, pes_problem, pes_etiology, \
            pes_signs_symptoms, intervention_type, prescribed_supplement, \
            prescribed_supplement_dose, texture_modification_plan, goal_1, goal_2, \
            goal_3, education_provided, resources_given, monitoring_indicators, \
            review_interval_weeks, review_date, onward_referral, additional_notes) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, \
            $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, \
            $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, \
            $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, \
            $76, $77, $78, $79, $80, $81, $82, $83, $84, $85, $86, $87, $88, $89, $90, \
            $91, $92, $93, $94, $95, $96, $97, $98, $99, $100, $101, $102, $103, $104, \
            $105, $106, $107, $108, $109, $110, $111, $112, $113, $114, $115, $116, \
            $117, $118, $119, $120, $121, $122, $123, $124, $125, $126, $127, $128, \
            $129, $130, $131, $132, $133, $134, $135, $136, $137, $138, $139, $140, \
            $141, $142, $143, $144, $145, $146, $147, $148, $149, $150, $151, $152, \
            $153, $154, $155, $156, $157, $158, $159, $160, $161, $162, $163, $164, \
            $165, $166, $167, $168, $169, $170, $171, $172, $173, $174, $175, $176, \
            $177, $178, $179, $180, $181, $182, $183, $184, $185, $186, $187, $188, \
            $189, $190, $191, $192, $193, $194, $195, $196, $197, $198, $199, $200, \
            $201, $202, $203, $204, $205, $206, $207, $208, $209, $210, $211, $212, \
            $213, $214, $215, $216, $217, $218, $219, $220, $221, $222, $223, $224, \
            $225, $226, $227, $228, $229, $230, $231, $232, $233, $234, $235, $236, \
            $237, $238, $239, $240, $241, $242, $243, $244, $245, $246) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.dietitian_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.service_name)
        .bind(&self.setting)
        .bind(&self.appointment_type)
        .bind(self.planned_duration_minutes)
        .bind(&self.interpreter_required)
        .bind(&self.interpreter_language)
        .bind(&self.referral_source)
        .bind(self.referral_date)
        .bind(&self.referral_reason)
        .bind(&self.primary_condition)
        .bind(&self.consent_to_record)
        .bind(&self.accompanied_by)
        .bind(&self.condition_diabetes)
        .bind(&self.condition_coeliac)
        .bind(&self.condition_inflammatory_bowel_disease)
        .bind(&self.condition_chronic_kidney_disease)
        .bind(&self.condition_liver_disease)
        .bind(&self.condition_cancer)
        .bind(&self.condition_cardiovascular_disease)
        .bind(&self.condition_respiratory_disease)
        .bind(&self.condition_stroke)
        .bind(&self.condition_dementia)
        .bind(&self.condition_eating_disorder)
        .bind(&self.condition_other)
        .bind(&self.recent_surgery)
        .bind(&self.recent_surgery_type)
        .bind(self.recent_surgery_date)
        .bind(&self.gastrointestinal_surgery)
        .bind(&self.current_symptoms)
        .bind(&self.family_history)
        .bind(&self.pregnancy_status)
        .bind(&self.takes_prescription_medicines)
        .bind(&self.takes_over_the_counter_medicines)
        .bind(&self.takes_vitamin_supplements)
        .bind(&self.takes_mineral_supplements)
        .bind(&self.takes_herbal_products)
        .bind(&self.takes_oral_nutritional_supplements)
        .bind(&self.oral_nutritional_supplement_detail)
        .bind(&self.enteral_nutrition)
        .bind(&self.enteral_route)
        .bind(&self.enteral_tube_problem)
        .bind(&self.parenteral_nutrition)
        .bind(&self.drug_nutrient_interaction)
        .bind(&self.drug_nutrient_interaction_detail)
        .bind(&self.medication_adherence)
        .bind(&self.medication_notes)
        .bind(&self.measurement_method)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(self.mid_upper_arm_circumference_as_cm)
        .bind(self.calf_circumference_as_cm)
        .bind(self.waist_as_cm)
        .bind(self.usual_weight_as_kg)
        .bind(self.weight_3_months_ago_as_kg)
        .bind(self.weight_6_months_ago_as_kg)
        .bind(self.weight_loss_percent)
        .bind(&self.weight_loss_is_intentional)
        .bind(&self.weight_trend)
        .bind(&self.clothes_or_jewellery_looser)
        .bind(&self.oedema_present)
        .bind(self.oedema_adjustment_kg)
        .bind(&self.ascites_present)
        .bind(&self.amputation_present)
        .bind(self.amputation_adjustment_percent)
        .bind(&self.anthropometry_notes)
        .bind(self.bloods_sample_date)
        .bind(self.albumin_g_per_l)
        .bind(self.c_reactive_protein_mg_per_l)
        .bind(self.haemoglobin_g_per_l)
        .bind(self.ferritin_ug_per_l)
        .bind(self.vitamin_b12_ng_per_l)
        .bind(self.folate_ug_per_l)
        .bind(self.vitamin_d_nmol_per_l)
        .bind(self.hba1c_mmol_per_mol)
        .bind(self.sodium_mmol_per_l)
        .bind(self.potassium_mmol_per_l)
        .bind(self.magnesium_mmol_per_l)
        .bind(self.phosphate_mmol_per_l)
        .bind(self.corrected_calcium_mmol_per_l)
        .bind(self.urea_mmol_per_l)
        .bind(self.creatinine_umol_per_l)
        .bind(self.egfr_ml_per_min)
        .bind(self.alanine_aminotransferase_u_per_l)
        .bind(self.bilirubin_umol_per_l)
        .bind(self.total_cholesterol_mmol_per_l)
        .bind(self.triglycerides_mmol_per_l)
        .bind(&self.biochemistry_notes)
        .bind(&self.subcutaneous_fat_loss)
        .bind(&self.muscle_wasting_temples)
        .bind(&self.muscle_wasting_clavicles)
        .bind(&self.muscle_wasting_quadriceps)
        .bind(&self.muscle_wasting_severity)
        .bind(&self.peripheral_oedema_severity)
        .bind(&self.oral_health)
        .bind(&self.dentition)
        .bind(&self.chewing_ability)
        .bind(&self.tongue_and_mucosa)
        .bind(&self.skin_condition)
        .bind(&self.hair_condition)
        .bind(&self.nail_condition)
        .bind(&self.pressure_ulcer_present)
        .bind(&self.pressure_ulcer_category)
        .bind(self.hand_grip_strength_kg)
        .bind(&self.physical_exam_notes)
        .bind(self.meals_per_day)
        .bind(self.snacks_per_day)
        .bind(&self.recall_breakfast)
        .bind(&self.recall_mid_morning)
        .bind(&self.recall_lunch)
        .bind(&self.recall_afternoon)
        .bind(&self.recall_dinner)
        .bind(&self.recall_evening)
        .bind(&self.portion_size)
        .bind(&self.appetite)
        .bind(self.appetite_score_0_10)
        .bind(self.proportion_of_usual_intake_percent)
        .bind(self.meals_out_per_week)
        .bind(self.takeaways_per_week)
        .bind(&self.food_diary_completed)
        .bind(self.estimated_energy_intake_kcal)
        .bind(self.estimated_protein_intake_g)
        .bind(&self.eats_alone)
        .bind(&self.dietary_recall_notes)
        .bind(self.fluid_intake_ml_per_day)
        .bind(&self.fluid_types)
        .bind(self.caffeinated_drinks_per_day)
        .bind(self.alcohol_units_per_week)
        .bind(&self.thickened_fluids)
        .bind(&self.thickened_fluids_iddsi_level)
        .bind(&self.hydration_signs)
        .bind(&self.fluid_restriction)
        .bind(self.fluid_restriction_ml_per_day)
        .bind(&self.hydration_notes)
        .bind(&self.has_food_allergy)
        .bind(&self.has_food_intolerance)
        .bind(&self.foods_avoided)
        .bind(&self.avoidance_reason)
        .bind(&self.dislikes)
        .bind(&self.therapeutic_diet)
        .bind(&self.dietary_pattern)
        .bind(&self.religious_or_cultural_requirement)
        .bind(&self.fasting_practice)
        .bind(&self.texture_modified_diet)
        .bind(&self.texture_modified_iddsi_level)
        .bind(&self.preferences_notes)
        .bind(&self.appetite_change)
        .bind(&self.early_satiety)
        .bind(&self.nausea)
        .bind(&self.vomiting)
        .bind(&self.dysphagia)
        .bind(&self.dysphagia_screen_outcome)
        .bind(&self.speech_and_language_therapy)
        .bind(&self.reflux)
        .bind(&self.abdominal_pain)
        .bind(&self.bloating)
        .bind(self.bowel_frequency_per_week)
        .bind(&self.bristol_stool_type)
        .bind(&self.constipation)
        .bind(&self.diarrhoea)
        .bind(&self.stoma_present)
        .bind(self.stoma_output_ml_per_day)
        .bind(&self.malabsorption_signs)
        .bind(&self.gastrointestinal_notes)
        .bind(&self.living_situation)
        .bind(&self.who_shops)
        .bind(&self.who_cooks)
        .bind(&self.cooking_skills)
        .bind(self.cooking_confidence_0_10)
        .bind(&self.has_cooker)
        .bind(&self.has_fridge)
        .bind(&self.has_freezer)
        .bind(&self.has_microwave)
        .bind(self.food_budget_per_week)
        .bind(&self.worried_food_would_run_out)
        .bind(&self.skipped_meals_for_money)
        .bind(&self.uses_food_bank)
        .bind(&self.access_to_shops)
        .bind(&self.has_transport)
        .bind(&self.work_pattern)
        .bind(&self.meal_support)
        .bind(&self.social_support)
        .bind(&self.environment_notes)
        .bind(&self.activity_level)
        .bind(&self.exercise_type)
        .bind(self.exercise_minutes_per_week)
        .bind(self.sedentary_hours_per_day)
        .bind(&self.mobility)
        .bind(self.falls_in_last_12_months)
        .bind(self.sarcf_strength)
        .bind(self.sarcf_walking)
        .bind(self.sarcf_rising_from_chair)
        .bind(self.sarcf_climbing_stairs)
        .bind(self.sarcf_falls)
        .bind(&self.eats_independently)
        .bind(&self.feeding_assistance_required)
        .bind(&self.function_notes)
        .bind(self.motivation_0_10)
        .bind(&self.stage_of_change)
        .bind(self.self_efficacy_0_10)
        .bind(&self.previous_attempts)
        .bind(&self.barriers)
        .bind(&self.scoff_make_yourself_sick)
        .bind(&self.scoff_lost_control)
        .bind(&self.scoff_lost_one_stone)
        .bind(&self.scoff_believe_yourself_fat)
        .bind(&self.scoff_food_dominates)
        .bind(&self.mood)
        .bind(&self.anxiety)
        .bind(&self.cognitive_impairment)
        .bind(&self.capacity_concern)
        .bind(&self.safeguarding_concern)
        .bind(&self.health_literacy)
        .bind(&self.preferred_learning_style)
        .bind(&self.patient_goal_in_own_words)
        .bind(&self.acutely_ill)
        .bind(&self.no_nutritional_intake_over_5_days)
        .bind(self.days_of_negligible_intake)
        .bind(self.nrs_2002_score)
        .bind(self.energy_requirement_kcal)
        .bind(self.protein_requirement_g)
        .bind(self.fluid_requirement_ml)
        .bind(&self.requirement_equation)
        .bind(&self.pes_problem)
        .bind(&self.pes_etiology)
        .bind(&self.pes_signs_symptoms)
        .bind(&self.intervention_type)
        .bind(&self.prescribed_supplement)
        .bind(&self.prescribed_supplement_dose)
        .bind(&self.texture_modification_plan)
        .bind(&self.goal_1)
        .bind(&self.goal_2)
        .bind(&self.goal_3)
        .bind(&self.education_provided)
        .bind(&self.resources_given)
        .bind(&self.monitoring_indicators)
        .bind(self.review_interval_weeks)
        .bind(self.review_date)
        .bind(&self.onward_referral)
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
            "UPDATE dietic_assessments SET patient_id = $2, dietitian_id = $3, status = \
            $4, assessment_date = $5, assessment_time = $6, site_name = $7, service_name \
            = $8, setting = $9, appointment_type = $10, planned_duration_minutes = $11, \
            interpreter_required = $12, interpreter_language = $13, referral_source = \
            $14, referral_date = $15, referral_reason = $16, primary_condition = $17, \
            consent_to_record = $18, accompanied_by = $19, condition_diabetes = $20, \
            condition_coeliac = $21, condition_inflammatory_bowel_disease = $22, \
            condition_chronic_kidney_disease = $23, condition_liver_disease = $24, \
            condition_cancer = $25, condition_cardiovascular_disease = $26, \
            condition_respiratory_disease = $27, condition_stroke = $28, \
            condition_dementia = $29, condition_eating_disorder = $30, condition_other = \
            $31, recent_surgery = $32, recent_surgery_type = $33, recent_surgery_date = \
            $34, gastrointestinal_surgery = $35, current_symptoms = $36, family_history \
            = $37, pregnancy_status = $38, takes_prescription_medicines = $39, \
            takes_over_the_counter_medicines = $40, takes_vitamin_supplements = $41, \
            takes_mineral_supplements = $42, takes_herbal_products = $43, \
            takes_oral_nutritional_supplements = $44, oral_nutritional_supplement_detail \
            = $45, enteral_nutrition = $46, enteral_route = $47, enteral_tube_problem = \
            $48, parenteral_nutrition = $49, drug_nutrient_interaction = $50, \
            drug_nutrient_interaction_detail = $51, medication_adherence = $52, \
            medication_notes = $53, measurement_method = $54, height_as_cm = $55, \
            weight_as_kg = $56, body_mass_index = $57, mid_upper_arm_circumference_as_cm \
            = $58, calf_circumference_as_cm = $59, waist_as_cm = $60, usual_weight_as_kg \
            = $61, weight_3_months_ago_as_kg = $62, weight_6_months_ago_as_kg = $63, \
            weight_loss_percent = $64, weight_loss_is_intentional = $65, weight_trend = \
            $66, clothes_or_jewellery_looser = $67, oedema_present = $68, \
            oedema_adjustment_kg = $69, ascites_present = $70, amputation_present = $71, \
            amputation_adjustment_percent = $72, anthropometry_notes = $73, \
            bloods_sample_date = $74, albumin_g_per_l = $75, c_reactive_protein_mg_per_l \
            = $76, haemoglobin_g_per_l = $77, ferritin_ug_per_l = $78, \
            vitamin_b12_ng_per_l = $79, folate_ug_per_l = $80, vitamin_d_nmol_per_l = \
            $81, hba1c_mmol_per_mol = $82, sodium_mmol_per_l = $83, potassium_mmol_per_l \
            = $84, magnesium_mmol_per_l = $85, phosphate_mmol_per_l = $86, \
            corrected_calcium_mmol_per_l = $87, urea_mmol_per_l = $88, \
            creatinine_umol_per_l = $89, egfr_ml_per_min = $90, \
            alanine_aminotransferase_u_per_l = $91, bilirubin_umol_per_l = $92, \
            total_cholesterol_mmol_per_l = $93, triglycerides_mmol_per_l = $94, \
            biochemistry_notes = $95, subcutaneous_fat_loss = $96, \
            muscle_wasting_temples = $97, muscle_wasting_clavicles = $98, \
            muscle_wasting_quadriceps = $99, muscle_wasting_severity = $100, \
            peripheral_oedema_severity = $101, oral_health = $102, dentition = $103, \
            chewing_ability = $104, tongue_and_mucosa = $105, skin_condition = $106, \
            hair_condition = $107, nail_condition = $108, pressure_ulcer_present = $109, \
            pressure_ulcer_category = $110, hand_grip_strength_kg = $111, \
            physical_exam_notes = $112, meals_per_day = $113, snacks_per_day = $114, \
            recall_breakfast = $115, recall_mid_morning = $116, recall_lunch = $117, \
            recall_afternoon = $118, recall_dinner = $119, recall_evening = $120, \
            portion_size = $121, appetite = $122, appetite_score_0_10 = $123, \
            proportion_of_usual_intake_percent = $124, meals_out_per_week = $125, \
            takeaways_per_week = $126, food_diary_completed = $127, \
            estimated_energy_intake_kcal = $128, estimated_protein_intake_g = $129, \
            eats_alone = $130, dietary_recall_notes = $131, fluid_intake_ml_per_day = \
            $132, fluid_types = $133, caffeinated_drinks_per_day = $134, \
            alcohol_units_per_week = $135, thickened_fluids = $136, \
            thickened_fluids_iddsi_level = $137, hydration_signs = $138, \
            fluid_restriction = $139, fluid_restriction_ml_per_day = $140, \
            hydration_notes = $141, has_food_allergy = $142, has_food_intolerance = \
            $143, foods_avoided = $144, avoidance_reason = $145, dislikes = $146, \
            therapeutic_diet = $147, dietary_pattern = $148, \
            religious_or_cultural_requirement = $149, fasting_practice = $150, \
            texture_modified_diet = $151, texture_modified_iddsi_level = $152, \
            preferences_notes = $153, appetite_change = $154, early_satiety = $155, \
            nausea = $156, vomiting = $157, dysphagia = $158, dysphagia_screen_outcome = \
            $159, speech_and_language_therapy = $160, reflux = $161, abdominal_pain = \
            $162, bloating = $163, bowel_frequency_per_week = $164, bristol_stool_type = \
            $165, constipation = $166, diarrhoea = $167, stoma_present = $168, \
            stoma_output_ml_per_day = $169, malabsorption_signs = $170, \
            gastrointestinal_notes = $171, living_situation = $172, who_shops = $173, \
            who_cooks = $174, cooking_skills = $175, cooking_confidence_0_10 = $176, \
            has_cooker = $177, has_fridge = $178, has_freezer = $179, has_microwave = \
            $180, food_budget_per_week = $181, worried_food_would_run_out = $182, \
            skipped_meals_for_money = $183, uses_food_bank = $184, access_to_shops = \
            $185, has_transport = $186, work_pattern = $187, meal_support = $188, \
            social_support = $189, environment_notes = $190, activity_level = $191, \
            exercise_type = $192, exercise_minutes_per_week = $193, \
            sedentary_hours_per_day = $194, mobility = $195, falls_in_last_12_months = \
            $196, sarcf_strength = $197, sarcf_walking = $198, sarcf_rising_from_chair = \
            $199, sarcf_climbing_stairs = $200, sarcf_falls = $201, eats_independently = \
            $202, feeding_assistance_required = $203, function_notes = $204, \
            motivation_0_10 = $205, stage_of_change = $206, self_efficacy_0_10 = $207, \
            previous_attempts = $208, barriers = $209, scoff_make_yourself_sick = $210, \
            scoff_lost_control = $211, scoff_lost_one_stone = $212, \
            scoff_believe_yourself_fat = $213, scoff_food_dominates = $214, mood = $215, \
            anxiety = $216, cognitive_impairment = $217, capacity_concern = $218, \
            safeguarding_concern = $219, health_literacy = $220, \
            preferred_learning_style = $221, patient_goal_in_own_words = $222, \
            acutely_ill = $223, no_nutritional_intake_over_5_days = $224, \
            days_of_negligible_intake = $225, nrs_2002_score = $226, \
            energy_requirement_kcal = $227, protein_requirement_g = $228, \
            fluid_requirement_ml = $229, requirement_equation = $230, pes_problem = \
            $231, pes_etiology = $232, pes_signs_symptoms = $233, intervention_type = \
            $234, prescribed_supplement = $235, prescribed_supplement_dose = $236, \
            texture_modification_plan = $237, goal_1 = $238, goal_2 = $239, goal_3 = \
            $240, education_provided = $241, resources_given = $242, \
            monitoring_indicators = $243, review_interval_weeks = $244, review_date = \
            $245, onward_referral = $246, additional_notes = $247, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($248::timestamptz IS NULL OR updated_at = $248) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.dietitian_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.site_name)
        .bind(&self.service_name)
        .bind(&self.setting)
        .bind(&self.appointment_type)
        .bind(self.planned_duration_minutes)
        .bind(&self.interpreter_required)
        .bind(&self.interpreter_language)
        .bind(&self.referral_source)
        .bind(self.referral_date)
        .bind(&self.referral_reason)
        .bind(&self.primary_condition)
        .bind(&self.consent_to_record)
        .bind(&self.accompanied_by)
        .bind(&self.condition_diabetes)
        .bind(&self.condition_coeliac)
        .bind(&self.condition_inflammatory_bowel_disease)
        .bind(&self.condition_chronic_kidney_disease)
        .bind(&self.condition_liver_disease)
        .bind(&self.condition_cancer)
        .bind(&self.condition_cardiovascular_disease)
        .bind(&self.condition_respiratory_disease)
        .bind(&self.condition_stroke)
        .bind(&self.condition_dementia)
        .bind(&self.condition_eating_disorder)
        .bind(&self.condition_other)
        .bind(&self.recent_surgery)
        .bind(&self.recent_surgery_type)
        .bind(self.recent_surgery_date)
        .bind(&self.gastrointestinal_surgery)
        .bind(&self.current_symptoms)
        .bind(&self.family_history)
        .bind(&self.pregnancy_status)
        .bind(&self.takes_prescription_medicines)
        .bind(&self.takes_over_the_counter_medicines)
        .bind(&self.takes_vitamin_supplements)
        .bind(&self.takes_mineral_supplements)
        .bind(&self.takes_herbal_products)
        .bind(&self.takes_oral_nutritional_supplements)
        .bind(&self.oral_nutritional_supplement_detail)
        .bind(&self.enteral_nutrition)
        .bind(&self.enteral_route)
        .bind(&self.enteral_tube_problem)
        .bind(&self.parenteral_nutrition)
        .bind(&self.drug_nutrient_interaction)
        .bind(&self.drug_nutrient_interaction_detail)
        .bind(&self.medication_adherence)
        .bind(&self.medication_notes)
        .bind(&self.measurement_method)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(self.mid_upper_arm_circumference_as_cm)
        .bind(self.calf_circumference_as_cm)
        .bind(self.waist_as_cm)
        .bind(self.usual_weight_as_kg)
        .bind(self.weight_3_months_ago_as_kg)
        .bind(self.weight_6_months_ago_as_kg)
        .bind(self.weight_loss_percent)
        .bind(&self.weight_loss_is_intentional)
        .bind(&self.weight_trend)
        .bind(&self.clothes_or_jewellery_looser)
        .bind(&self.oedema_present)
        .bind(self.oedema_adjustment_kg)
        .bind(&self.ascites_present)
        .bind(&self.amputation_present)
        .bind(self.amputation_adjustment_percent)
        .bind(&self.anthropometry_notes)
        .bind(self.bloods_sample_date)
        .bind(self.albumin_g_per_l)
        .bind(self.c_reactive_protein_mg_per_l)
        .bind(self.haemoglobin_g_per_l)
        .bind(self.ferritin_ug_per_l)
        .bind(self.vitamin_b12_ng_per_l)
        .bind(self.folate_ug_per_l)
        .bind(self.vitamin_d_nmol_per_l)
        .bind(self.hba1c_mmol_per_mol)
        .bind(self.sodium_mmol_per_l)
        .bind(self.potassium_mmol_per_l)
        .bind(self.magnesium_mmol_per_l)
        .bind(self.phosphate_mmol_per_l)
        .bind(self.corrected_calcium_mmol_per_l)
        .bind(self.urea_mmol_per_l)
        .bind(self.creatinine_umol_per_l)
        .bind(self.egfr_ml_per_min)
        .bind(self.alanine_aminotransferase_u_per_l)
        .bind(self.bilirubin_umol_per_l)
        .bind(self.total_cholesterol_mmol_per_l)
        .bind(self.triglycerides_mmol_per_l)
        .bind(&self.biochemistry_notes)
        .bind(&self.subcutaneous_fat_loss)
        .bind(&self.muscle_wasting_temples)
        .bind(&self.muscle_wasting_clavicles)
        .bind(&self.muscle_wasting_quadriceps)
        .bind(&self.muscle_wasting_severity)
        .bind(&self.peripheral_oedema_severity)
        .bind(&self.oral_health)
        .bind(&self.dentition)
        .bind(&self.chewing_ability)
        .bind(&self.tongue_and_mucosa)
        .bind(&self.skin_condition)
        .bind(&self.hair_condition)
        .bind(&self.nail_condition)
        .bind(&self.pressure_ulcer_present)
        .bind(&self.pressure_ulcer_category)
        .bind(self.hand_grip_strength_kg)
        .bind(&self.physical_exam_notes)
        .bind(self.meals_per_day)
        .bind(self.snacks_per_day)
        .bind(&self.recall_breakfast)
        .bind(&self.recall_mid_morning)
        .bind(&self.recall_lunch)
        .bind(&self.recall_afternoon)
        .bind(&self.recall_dinner)
        .bind(&self.recall_evening)
        .bind(&self.portion_size)
        .bind(&self.appetite)
        .bind(self.appetite_score_0_10)
        .bind(self.proportion_of_usual_intake_percent)
        .bind(self.meals_out_per_week)
        .bind(self.takeaways_per_week)
        .bind(&self.food_diary_completed)
        .bind(self.estimated_energy_intake_kcal)
        .bind(self.estimated_protein_intake_g)
        .bind(&self.eats_alone)
        .bind(&self.dietary_recall_notes)
        .bind(self.fluid_intake_ml_per_day)
        .bind(&self.fluid_types)
        .bind(self.caffeinated_drinks_per_day)
        .bind(self.alcohol_units_per_week)
        .bind(&self.thickened_fluids)
        .bind(&self.thickened_fluids_iddsi_level)
        .bind(&self.hydration_signs)
        .bind(&self.fluid_restriction)
        .bind(self.fluid_restriction_ml_per_day)
        .bind(&self.hydration_notes)
        .bind(&self.has_food_allergy)
        .bind(&self.has_food_intolerance)
        .bind(&self.foods_avoided)
        .bind(&self.avoidance_reason)
        .bind(&self.dislikes)
        .bind(&self.therapeutic_diet)
        .bind(&self.dietary_pattern)
        .bind(&self.religious_or_cultural_requirement)
        .bind(&self.fasting_practice)
        .bind(&self.texture_modified_diet)
        .bind(&self.texture_modified_iddsi_level)
        .bind(&self.preferences_notes)
        .bind(&self.appetite_change)
        .bind(&self.early_satiety)
        .bind(&self.nausea)
        .bind(&self.vomiting)
        .bind(&self.dysphagia)
        .bind(&self.dysphagia_screen_outcome)
        .bind(&self.speech_and_language_therapy)
        .bind(&self.reflux)
        .bind(&self.abdominal_pain)
        .bind(&self.bloating)
        .bind(self.bowel_frequency_per_week)
        .bind(&self.bristol_stool_type)
        .bind(&self.constipation)
        .bind(&self.diarrhoea)
        .bind(&self.stoma_present)
        .bind(self.stoma_output_ml_per_day)
        .bind(&self.malabsorption_signs)
        .bind(&self.gastrointestinal_notes)
        .bind(&self.living_situation)
        .bind(&self.who_shops)
        .bind(&self.who_cooks)
        .bind(&self.cooking_skills)
        .bind(self.cooking_confidence_0_10)
        .bind(&self.has_cooker)
        .bind(&self.has_fridge)
        .bind(&self.has_freezer)
        .bind(&self.has_microwave)
        .bind(self.food_budget_per_week)
        .bind(&self.worried_food_would_run_out)
        .bind(&self.skipped_meals_for_money)
        .bind(&self.uses_food_bank)
        .bind(&self.access_to_shops)
        .bind(&self.has_transport)
        .bind(&self.work_pattern)
        .bind(&self.meal_support)
        .bind(&self.social_support)
        .bind(&self.environment_notes)
        .bind(&self.activity_level)
        .bind(&self.exercise_type)
        .bind(self.exercise_minutes_per_week)
        .bind(self.sedentary_hours_per_day)
        .bind(&self.mobility)
        .bind(self.falls_in_last_12_months)
        .bind(self.sarcf_strength)
        .bind(self.sarcf_walking)
        .bind(self.sarcf_rising_from_chair)
        .bind(self.sarcf_climbing_stairs)
        .bind(self.sarcf_falls)
        .bind(&self.eats_independently)
        .bind(&self.feeding_assistance_required)
        .bind(&self.function_notes)
        .bind(self.motivation_0_10)
        .bind(&self.stage_of_change)
        .bind(self.self_efficacy_0_10)
        .bind(&self.previous_attempts)
        .bind(&self.barriers)
        .bind(&self.scoff_make_yourself_sick)
        .bind(&self.scoff_lost_control)
        .bind(&self.scoff_lost_one_stone)
        .bind(&self.scoff_believe_yourself_fat)
        .bind(&self.scoff_food_dominates)
        .bind(&self.mood)
        .bind(&self.anxiety)
        .bind(&self.cognitive_impairment)
        .bind(&self.capacity_concern)
        .bind(&self.safeguarding_concern)
        .bind(&self.health_literacy)
        .bind(&self.preferred_learning_style)
        .bind(&self.patient_goal_in_own_words)
        .bind(&self.acutely_ill)
        .bind(&self.no_nutritional_intake_over_5_days)
        .bind(self.days_of_negligible_intake)
        .bind(self.nrs_2002_score)
        .bind(self.energy_requirement_kcal)
        .bind(self.protein_requirement_g)
        .bind(self.fluid_requirement_ml)
        .bind(&self.requirement_equation)
        .bind(&self.pes_problem)
        .bind(&self.pes_etiology)
        .bind(&self.pes_signs_symptoms)
        .bind(&self.intervention_type)
        .bind(&self.prescribed_supplement)
        .bind(&self.prescribed_supplement_dose)
        .bind(&self.texture_modification_plan)
        .bind(&self.goal_1)
        .bind(&self.goal_2)
        .bind(&self.goal_3)
        .bind(&self.education_provided)
        .bind(&self.resources_given)
        .bind(&self.monitoring_indicators)
        .bind(self.review_interval_weeks)
        .bind(self.review_date)
        .bind(&self.onward_referral)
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
    pub dietitian_id: PatchValue<Uuid>,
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
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub appointment_type: PatchValue<String>,
    #[serde(default)]
    pub planned_duration_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub interpreter_required: PatchValue<String>,
    #[serde(default)]
    pub interpreter_language: PatchValue<String>,
    #[serde(default)]
    pub referral_source: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub referral_reason: PatchValue<String>,
    #[serde(default)]
    pub primary_condition: PatchValue<String>,
    #[serde(default)]
    pub consent_to_record: PatchValue<String>,
    #[serde(default)]
    pub accompanied_by: PatchValue<String>,
    #[serde(default)]
    pub condition_diabetes: PatchValue<String>,
    #[serde(default)]
    pub condition_coeliac: PatchValue<String>,
    #[serde(default)]
    pub condition_inflammatory_bowel_disease: PatchValue<String>,
    #[serde(default)]
    pub condition_chronic_kidney_disease: PatchValue<String>,
    #[serde(default)]
    pub condition_liver_disease: PatchValue<String>,
    #[serde(default)]
    pub condition_cancer: PatchValue<String>,
    #[serde(default)]
    pub condition_cardiovascular_disease: PatchValue<String>,
    #[serde(default)]
    pub condition_respiratory_disease: PatchValue<String>,
    #[serde(default)]
    pub condition_stroke: PatchValue<String>,
    #[serde(default)]
    pub condition_dementia: PatchValue<String>,
    #[serde(default)]
    pub condition_eating_disorder: PatchValue<String>,
    #[serde(default)]
    pub condition_other: PatchValue<String>,
    #[serde(default)]
    pub recent_surgery: PatchValue<String>,
    #[serde(default)]
    pub recent_surgery_type: PatchValue<String>,
    #[serde(default)]
    pub recent_surgery_date: PatchNullable<Date>,
    #[serde(default)]
    pub gastrointestinal_surgery: PatchValue<String>,
    #[serde(default)]
    pub current_symptoms: PatchValue<String>,
    #[serde(default)]
    pub family_history: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
    #[serde(default)]
    pub takes_prescription_medicines: PatchValue<String>,
    #[serde(default)]
    pub takes_over_the_counter_medicines: PatchValue<String>,
    #[serde(default)]
    pub takes_vitamin_supplements: PatchValue<String>,
    #[serde(default)]
    pub takes_mineral_supplements: PatchValue<String>,
    #[serde(default)]
    pub takes_herbal_products: PatchValue<String>,
    #[serde(default)]
    pub takes_oral_nutritional_supplements: PatchValue<String>,
    #[serde(default)]
    pub oral_nutritional_supplement_detail: PatchValue<String>,
    #[serde(default)]
    pub enteral_nutrition: PatchValue<String>,
    #[serde(default)]
    pub enteral_route: PatchValue<String>,
    #[serde(default)]
    pub enteral_tube_problem: PatchValue<String>,
    #[serde(default)]
    pub parenteral_nutrition: PatchValue<String>,
    #[serde(default)]
    pub drug_nutrient_interaction: PatchValue<String>,
    #[serde(default)]
    pub drug_nutrient_interaction_detail: PatchValue<String>,
    #[serde(default)]
    pub medication_adherence: PatchValue<String>,
    #[serde(default)]
    pub medication_notes: PatchValue<String>,
    #[serde(default)]
    pub measurement_method: PatchValue<String>,
    #[serde(default)]
    pub height_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub weight_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub body_mass_index: PatchNullable<f64>,
    #[serde(default)]
    pub mid_upper_arm_circumference_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub calf_circumference_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub waist_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub usual_weight_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub weight_3_months_ago_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub weight_6_months_ago_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub weight_loss_percent: PatchNullable<f64>,
    #[serde(default)]
    pub weight_loss_is_intentional: PatchValue<String>,
    #[serde(default)]
    pub weight_trend: PatchValue<String>,
    #[serde(default)]
    pub clothes_or_jewellery_looser: PatchValue<String>,
    #[serde(default)]
    pub oedema_present: PatchValue<String>,
    #[serde(default)]
    pub oedema_adjustment_kg: PatchNullable<f64>,
    #[serde(default)]
    pub ascites_present: PatchValue<String>,
    #[serde(default)]
    pub amputation_present: PatchValue<String>,
    #[serde(default)]
    pub amputation_adjustment_percent: PatchNullable<f64>,
    #[serde(default)]
    pub anthropometry_notes: PatchValue<String>,
    #[serde(default)]
    pub bloods_sample_date: PatchNullable<Date>,
    #[serde(default)]
    pub albumin_g_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub c_reactive_protein_mg_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub haemoglobin_g_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub ferritin_ug_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub vitamin_b12_ng_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub folate_ug_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub vitamin_d_nmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub hba1c_mmol_per_mol: PatchNullable<f64>,
    #[serde(default)]
    pub sodium_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub potassium_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub magnesium_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub phosphate_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub corrected_calcium_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub urea_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine_umol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub egfr_ml_per_min: PatchNullable<f64>,
    #[serde(default)]
    pub alanine_aminotransferase_u_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub bilirubin_umol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub total_cholesterol_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub triglycerides_mmol_per_l: PatchNullable<f64>,
    #[serde(default)]
    pub biochemistry_notes: PatchValue<String>,
    #[serde(default)]
    pub subcutaneous_fat_loss: PatchValue<String>,
    #[serde(default)]
    pub muscle_wasting_temples: PatchValue<String>,
    #[serde(default)]
    pub muscle_wasting_clavicles: PatchValue<String>,
    #[serde(default)]
    pub muscle_wasting_quadriceps: PatchValue<String>,
    #[serde(default)]
    pub muscle_wasting_severity: PatchValue<String>,
    #[serde(default)]
    pub peripheral_oedema_severity: PatchValue<String>,
    #[serde(default)]
    pub oral_health: PatchValue<String>,
    #[serde(default)]
    pub dentition: PatchValue<String>,
    #[serde(default)]
    pub chewing_ability: PatchValue<String>,
    #[serde(default)]
    pub tongue_and_mucosa: PatchValue<String>,
    #[serde(default)]
    pub skin_condition: PatchValue<String>,
    #[serde(default)]
    pub hair_condition: PatchValue<String>,
    #[serde(default)]
    pub nail_condition: PatchValue<String>,
    #[serde(default)]
    pub pressure_ulcer_present: PatchValue<String>,
    #[serde(default)]
    pub pressure_ulcer_category: PatchValue<String>,
    #[serde(default)]
    pub hand_grip_strength_kg: PatchNullable<f64>,
    #[serde(default)]
    pub physical_exam_notes: PatchValue<String>,
    #[serde(default)]
    pub meals_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub snacks_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub recall_breakfast: PatchValue<String>,
    #[serde(default)]
    pub recall_mid_morning: PatchValue<String>,
    #[serde(default)]
    pub recall_lunch: PatchValue<String>,
    #[serde(default)]
    pub recall_afternoon: PatchValue<String>,
    #[serde(default)]
    pub recall_dinner: PatchValue<String>,
    #[serde(default)]
    pub recall_evening: PatchValue<String>,
    #[serde(default)]
    pub portion_size: PatchValue<String>,
    #[serde(default)]
    pub appetite: PatchValue<String>,
    #[serde(default)]
    pub appetite_score_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub proportion_of_usual_intake_percent: PatchNullable<i32>,
    #[serde(default)]
    pub meals_out_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub takeaways_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub food_diary_completed: PatchValue<String>,
    #[serde(default)]
    pub estimated_energy_intake_kcal: PatchNullable<i32>,
    #[serde(default)]
    pub estimated_protein_intake_g: PatchNullable<i32>,
    #[serde(default)]
    pub eats_alone: PatchValue<String>,
    #[serde(default)]
    pub dietary_recall_notes: PatchValue<String>,
    #[serde(default)]
    pub fluid_intake_ml_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub fluid_types: PatchValue<String>,
    #[serde(default)]
    pub caffeinated_drinks_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub alcohol_units_per_week: PatchNullable<f64>,
    #[serde(default)]
    pub thickened_fluids: PatchValue<String>,
    #[serde(default)]
    pub thickened_fluids_iddsi_level: PatchValue<String>,
    #[serde(default)]
    pub hydration_signs: PatchValue<String>,
    #[serde(default)]
    pub fluid_restriction: PatchValue<String>,
    #[serde(default)]
    pub fluid_restriction_ml_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub hydration_notes: PatchValue<String>,
    #[serde(default)]
    pub has_food_allergy: PatchValue<String>,
    #[serde(default)]
    pub has_food_intolerance: PatchValue<String>,
    #[serde(default)]
    pub foods_avoided: PatchValue<String>,
    #[serde(default)]
    pub avoidance_reason: PatchValue<String>,
    #[serde(default)]
    pub dislikes: PatchValue<String>,
    #[serde(default)]
    pub therapeutic_diet: PatchValue<String>,
    #[serde(default)]
    pub dietary_pattern: PatchValue<String>,
    #[serde(default)]
    pub religious_or_cultural_requirement: PatchValue<String>,
    #[serde(default)]
    pub fasting_practice: PatchValue<String>,
    #[serde(default)]
    pub texture_modified_diet: PatchValue<String>,
    #[serde(default)]
    pub texture_modified_iddsi_level: PatchValue<String>,
    #[serde(default)]
    pub preferences_notes: PatchValue<String>,
    #[serde(default)]
    pub appetite_change: PatchValue<String>,
    #[serde(default)]
    pub early_satiety: PatchValue<String>,
    #[serde(default)]
    pub nausea: PatchValue<String>,
    #[serde(default)]
    pub vomiting: PatchValue<String>,
    #[serde(default)]
    pub dysphagia: PatchValue<String>,
    #[serde(default)]
    pub dysphagia_screen_outcome: PatchValue<String>,
    #[serde(default)]
    pub speech_and_language_therapy: PatchValue<String>,
    #[serde(default)]
    pub reflux: PatchValue<String>,
    #[serde(default)]
    pub abdominal_pain: PatchValue<String>,
    #[serde(default)]
    pub bloating: PatchValue<String>,
    #[serde(default)]
    pub bowel_frequency_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub bristol_stool_type: PatchValue<String>,
    #[serde(default)]
    pub constipation: PatchValue<String>,
    #[serde(default)]
    pub diarrhoea: PatchValue<String>,
    #[serde(default)]
    pub stoma_present: PatchValue<String>,
    #[serde(default)]
    pub stoma_output_ml_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub malabsorption_signs: PatchValue<String>,
    #[serde(default)]
    pub gastrointestinal_notes: PatchValue<String>,
    #[serde(default)]
    pub living_situation: PatchValue<String>,
    #[serde(default)]
    pub who_shops: PatchValue<String>,
    #[serde(default)]
    pub who_cooks: PatchValue<String>,
    #[serde(default)]
    pub cooking_skills: PatchValue<String>,
    #[serde(default)]
    pub cooking_confidence_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub has_cooker: PatchValue<String>,
    #[serde(default)]
    pub has_fridge: PatchValue<String>,
    #[serde(default)]
    pub has_freezer: PatchValue<String>,
    #[serde(default)]
    pub has_microwave: PatchValue<String>,
    #[serde(default)]
    pub food_budget_per_week: PatchNullable<f64>,
    #[serde(default)]
    pub worried_food_would_run_out: PatchValue<String>,
    #[serde(default)]
    pub skipped_meals_for_money: PatchValue<String>,
    #[serde(default)]
    pub uses_food_bank: PatchValue<String>,
    #[serde(default)]
    pub access_to_shops: PatchValue<String>,
    #[serde(default)]
    pub has_transport: PatchValue<String>,
    #[serde(default)]
    pub work_pattern: PatchValue<String>,
    #[serde(default)]
    pub meal_support: PatchValue<String>,
    #[serde(default)]
    pub social_support: PatchValue<String>,
    #[serde(default)]
    pub environment_notes: PatchValue<String>,
    #[serde(default)]
    pub activity_level: PatchValue<String>,
    #[serde(default)]
    pub exercise_type: PatchValue<String>,
    #[serde(default)]
    pub exercise_minutes_per_week: PatchNullable<i32>,
    #[serde(default)]
    pub sedentary_hours_per_day: PatchNullable<f64>,
    #[serde(default)]
    pub mobility: PatchValue<String>,
    #[serde(default)]
    pub falls_in_last_12_months: PatchNullable<i32>,
    #[serde(default)]
    pub sarcf_strength: PatchNullable<i32>,
    #[serde(default)]
    pub sarcf_walking: PatchNullable<i32>,
    #[serde(default)]
    pub sarcf_rising_from_chair: PatchNullable<i32>,
    #[serde(default)]
    pub sarcf_climbing_stairs: PatchNullable<i32>,
    #[serde(default)]
    pub sarcf_falls: PatchNullable<i32>,
    #[serde(default)]
    pub eats_independently: PatchValue<String>,
    #[serde(default)]
    pub feeding_assistance_required: PatchValue<String>,
    #[serde(default)]
    pub function_notes: PatchValue<String>,
    #[serde(default)]
    pub motivation_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub stage_of_change: PatchValue<String>,
    #[serde(default)]
    pub self_efficacy_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub previous_attempts: PatchValue<String>,
    #[serde(default)]
    pub barriers: PatchValue<String>,
    #[serde(default)]
    pub scoff_make_yourself_sick: PatchValue<String>,
    #[serde(default)]
    pub scoff_lost_control: PatchValue<String>,
    #[serde(default)]
    pub scoff_lost_one_stone: PatchValue<String>,
    #[serde(default)]
    pub scoff_believe_yourself_fat: PatchValue<String>,
    #[serde(default)]
    pub scoff_food_dominates: PatchValue<String>,
    #[serde(default)]
    pub mood: PatchValue<String>,
    #[serde(default)]
    pub anxiety: PatchValue<String>,
    #[serde(default)]
    pub cognitive_impairment: PatchValue<String>,
    #[serde(default)]
    pub capacity_concern: PatchValue<String>,
    #[serde(default)]
    pub safeguarding_concern: PatchValue<String>,
    #[serde(default)]
    pub health_literacy: PatchValue<String>,
    #[serde(default)]
    pub preferred_learning_style: PatchValue<String>,
    #[serde(default)]
    pub patient_goal_in_own_words: PatchValue<String>,
    #[serde(default)]
    pub acutely_ill: PatchValue<String>,
    #[serde(default)]
    pub no_nutritional_intake_over_5_days: PatchValue<String>,
    #[serde(default)]
    pub days_of_negligible_intake: PatchNullable<i32>,
    #[serde(default)]
    pub nrs_2002_score: PatchNullable<i32>,
    #[serde(default)]
    pub energy_requirement_kcal: PatchNullable<i32>,
    #[serde(default)]
    pub protein_requirement_g: PatchNullable<i32>,
    #[serde(default)]
    pub fluid_requirement_ml: PatchNullable<i32>,
    #[serde(default)]
    pub requirement_equation: PatchValue<String>,
    #[serde(default)]
    pub pes_problem: PatchValue<String>,
    #[serde(default)]
    pub pes_etiology: PatchValue<String>,
    #[serde(default)]
    pub pes_signs_symptoms: PatchValue<String>,
    #[serde(default)]
    pub intervention_type: PatchValue<String>,
    #[serde(default)]
    pub prescribed_supplement: PatchValue<String>,
    #[serde(default)]
    pub prescribed_supplement_dose: PatchValue<String>,
    #[serde(default)]
    pub texture_modification_plan: PatchValue<String>,
    #[serde(default)]
    pub goal_1: PatchValue<String>,
    #[serde(default)]
    pub goal_2: PatchValue<String>,
    #[serde(default)]
    pub goal_3: PatchValue<String>,
    #[serde(default)]
    pub education_provided: PatchValue<String>,
    #[serde(default)]
    pub resources_given: PatchValue<String>,
    #[serde(default)]
    pub monitoring_indicators: PatchValue<String>,
    #[serde(default)]
    pub review_interval_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub review_date: PatchNullable<Date>,
    #[serde(default)]
    pub onward_referral: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            dietitian_id: self.dietitian_id.apply(current.dietitian_id),
            status: self.status.apply(current.status),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            site_name: self.site_name.apply(current.site_name),
            service_name: self.service_name.apply(current.service_name),
            setting: self.setting.apply(current.setting),
            appointment_type: self.appointment_type.apply(current.appointment_type),
            planned_duration_minutes: self.planned_duration_minutes.apply(current.planned_duration_minutes),
            interpreter_required: self.interpreter_required.apply(current.interpreter_required),
            interpreter_language: self.interpreter_language.apply(current.interpreter_language),
            referral_source: self.referral_source.apply(current.referral_source),
            referral_date: self.referral_date.apply(current.referral_date),
            referral_reason: self.referral_reason.apply(current.referral_reason),
            primary_condition: self.primary_condition.apply(current.primary_condition),
            consent_to_record: self.consent_to_record.apply(current.consent_to_record),
            accompanied_by: self.accompanied_by.apply(current.accompanied_by),
            condition_diabetes: self.condition_diabetes.apply(current.condition_diabetes),
            condition_coeliac: self.condition_coeliac.apply(current.condition_coeliac),
            condition_inflammatory_bowel_disease: self.condition_inflammatory_bowel_disease.apply(current.condition_inflammatory_bowel_disease),
            condition_chronic_kidney_disease: self.condition_chronic_kidney_disease.apply(current.condition_chronic_kidney_disease),
            condition_liver_disease: self.condition_liver_disease.apply(current.condition_liver_disease),
            condition_cancer: self.condition_cancer.apply(current.condition_cancer),
            condition_cardiovascular_disease: self.condition_cardiovascular_disease.apply(current.condition_cardiovascular_disease),
            condition_respiratory_disease: self.condition_respiratory_disease.apply(current.condition_respiratory_disease),
            condition_stroke: self.condition_stroke.apply(current.condition_stroke),
            condition_dementia: self.condition_dementia.apply(current.condition_dementia),
            condition_eating_disorder: self.condition_eating_disorder.apply(current.condition_eating_disorder),
            condition_other: self.condition_other.apply(current.condition_other),
            recent_surgery: self.recent_surgery.apply(current.recent_surgery),
            recent_surgery_type: self.recent_surgery_type.apply(current.recent_surgery_type),
            recent_surgery_date: self.recent_surgery_date.apply(current.recent_surgery_date),
            gastrointestinal_surgery: self.gastrointestinal_surgery.apply(current.gastrointestinal_surgery),
            current_symptoms: self.current_symptoms.apply(current.current_symptoms),
            family_history: self.family_history.apply(current.family_history),
            pregnancy_status: self.pregnancy_status.apply(current.pregnancy_status),
            takes_prescription_medicines: self.takes_prescription_medicines.apply(current.takes_prescription_medicines),
            takes_over_the_counter_medicines: self.takes_over_the_counter_medicines.apply(current.takes_over_the_counter_medicines),
            takes_vitamin_supplements: self.takes_vitamin_supplements.apply(current.takes_vitamin_supplements),
            takes_mineral_supplements: self.takes_mineral_supplements.apply(current.takes_mineral_supplements),
            takes_herbal_products: self.takes_herbal_products.apply(current.takes_herbal_products),
            takes_oral_nutritional_supplements: self.takes_oral_nutritional_supplements.apply(current.takes_oral_nutritional_supplements),
            oral_nutritional_supplement_detail: self.oral_nutritional_supplement_detail.apply(current.oral_nutritional_supplement_detail),
            enteral_nutrition: self.enteral_nutrition.apply(current.enteral_nutrition),
            enteral_route: self.enteral_route.apply(current.enteral_route),
            enteral_tube_problem: self.enteral_tube_problem.apply(current.enteral_tube_problem),
            parenteral_nutrition: self.parenteral_nutrition.apply(current.parenteral_nutrition),
            drug_nutrient_interaction: self.drug_nutrient_interaction.apply(current.drug_nutrient_interaction),
            drug_nutrient_interaction_detail: self.drug_nutrient_interaction_detail.apply(current.drug_nutrient_interaction_detail),
            medication_adherence: self.medication_adherence.apply(current.medication_adherence),
            medication_notes: self.medication_notes.apply(current.medication_notes),
            measurement_method: self.measurement_method.apply(current.measurement_method),
            height_as_cm: self.height_as_cm.apply(current.height_as_cm),
            weight_as_kg: self.weight_as_kg.apply(current.weight_as_kg),
            body_mass_index: self.body_mass_index.apply(current.body_mass_index),
            mid_upper_arm_circumference_as_cm: self.mid_upper_arm_circumference_as_cm.apply(current.mid_upper_arm_circumference_as_cm),
            calf_circumference_as_cm: self.calf_circumference_as_cm.apply(current.calf_circumference_as_cm),
            waist_as_cm: self.waist_as_cm.apply(current.waist_as_cm),
            usual_weight_as_kg: self.usual_weight_as_kg.apply(current.usual_weight_as_kg),
            weight_3_months_ago_as_kg: self.weight_3_months_ago_as_kg.apply(current.weight_3_months_ago_as_kg),
            weight_6_months_ago_as_kg: self.weight_6_months_ago_as_kg.apply(current.weight_6_months_ago_as_kg),
            weight_loss_percent: self.weight_loss_percent.apply(current.weight_loss_percent),
            weight_loss_is_intentional: self.weight_loss_is_intentional.apply(current.weight_loss_is_intentional),
            weight_trend: self.weight_trend.apply(current.weight_trend),
            clothes_or_jewellery_looser: self.clothes_or_jewellery_looser.apply(current.clothes_or_jewellery_looser),
            oedema_present: self.oedema_present.apply(current.oedema_present),
            oedema_adjustment_kg: self.oedema_adjustment_kg.apply(current.oedema_adjustment_kg),
            ascites_present: self.ascites_present.apply(current.ascites_present),
            amputation_present: self.amputation_present.apply(current.amputation_present),
            amputation_adjustment_percent: self.amputation_adjustment_percent.apply(current.amputation_adjustment_percent),
            anthropometry_notes: self.anthropometry_notes.apply(current.anthropometry_notes),
            bloods_sample_date: self.bloods_sample_date.apply(current.bloods_sample_date),
            albumin_g_per_l: self.albumin_g_per_l.apply(current.albumin_g_per_l),
            c_reactive_protein_mg_per_l: self.c_reactive_protein_mg_per_l.apply(current.c_reactive_protein_mg_per_l),
            haemoglobin_g_per_l: self.haemoglobin_g_per_l.apply(current.haemoglobin_g_per_l),
            ferritin_ug_per_l: self.ferritin_ug_per_l.apply(current.ferritin_ug_per_l),
            vitamin_b12_ng_per_l: self.vitamin_b12_ng_per_l.apply(current.vitamin_b12_ng_per_l),
            folate_ug_per_l: self.folate_ug_per_l.apply(current.folate_ug_per_l),
            vitamin_d_nmol_per_l: self.vitamin_d_nmol_per_l.apply(current.vitamin_d_nmol_per_l),
            hba1c_mmol_per_mol: self.hba1c_mmol_per_mol.apply(current.hba1c_mmol_per_mol),
            sodium_mmol_per_l: self.sodium_mmol_per_l.apply(current.sodium_mmol_per_l),
            potassium_mmol_per_l: self.potassium_mmol_per_l.apply(current.potassium_mmol_per_l),
            magnesium_mmol_per_l: self.magnesium_mmol_per_l.apply(current.magnesium_mmol_per_l),
            phosphate_mmol_per_l: self.phosphate_mmol_per_l.apply(current.phosphate_mmol_per_l),
            corrected_calcium_mmol_per_l: self.corrected_calcium_mmol_per_l.apply(current.corrected_calcium_mmol_per_l),
            urea_mmol_per_l: self.urea_mmol_per_l.apply(current.urea_mmol_per_l),
            creatinine_umol_per_l: self.creatinine_umol_per_l.apply(current.creatinine_umol_per_l),
            egfr_ml_per_min: self.egfr_ml_per_min.apply(current.egfr_ml_per_min),
            alanine_aminotransferase_u_per_l: self.alanine_aminotransferase_u_per_l.apply(current.alanine_aminotransferase_u_per_l),
            bilirubin_umol_per_l: self.bilirubin_umol_per_l.apply(current.bilirubin_umol_per_l),
            total_cholesterol_mmol_per_l: self.total_cholesterol_mmol_per_l.apply(current.total_cholesterol_mmol_per_l),
            triglycerides_mmol_per_l: self.triglycerides_mmol_per_l.apply(current.triglycerides_mmol_per_l),
            biochemistry_notes: self.biochemistry_notes.apply(current.biochemistry_notes),
            subcutaneous_fat_loss: self.subcutaneous_fat_loss.apply(current.subcutaneous_fat_loss),
            muscle_wasting_temples: self.muscle_wasting_temples.apply(current.muscle_wasting_temples),
            muscle_wasting_clavicles: self.muscle_wasting_clavicles.apply(current.muscle_wasting_clavicles),
            muscle_wasting_quadriceps: self.muscle_wasting_quadriceps.apply(current.muscle_wasting_quadriceps),
            muscle_wasting_severity: self.muscle_wasting_severity.apply(current.muscle_wasting_severity),
            peripheral_oedema_severity: self.peripheral_oedema_severity.apply(current.peripheral_oedema_severity),
            oral_health: self.oral_health.apply(current.oral_health),
            dentition: self.dentition.apply(current.dentition),
            chewing_ability: self.chewing_ability.apply(current.chewing_ability),
            tongue_and_mucosa: self.tongue_and_mucosa.apply(current.tongue_and_mucosa),
            skin_condition: self.skin_condition.apply(current.skin_condition),
            hair_condition: self.hair_condition.apply(current.hair_condition),
            nail_condition: self.nail_condition.apply(current.nail_condition),
            pressure_ulcer_present: self.pressure_ulcer_present.apply(current.pressure_ulcer_present),
            pressure_ulcer_category: self.pressure_ulcer_category.apply(current.pressure_ulcer_category),
            hand_grip_strength_kg: self.hand_grip_strength_kg.apply(current.hand_grip_strength_kg),
            physical_exam_notes: self.physical_exam_notes.apply(current.physical_exam_notes),
            meals_per_day: self.meals_per_day.apply(current.meals_per_day),
            snacks_per_day: self.snacks_per_day.apply(current.snacks_per_day),
            recall_breakfast: self.recall_breakfast.apply(current.recall_breakfast),
            recall_mid_morning: self.recall_mid_morning.apply(current.recall_mid_morning),
            recall_lunch: self.recall_lunch.apply(current.recall_lunch),
            recall_afternoon: self.recall_afternoon.apply(current.recall_afternoon),
            recall_dinner: self.recall_dinner.apply(current.recall_dinner),
            recall_evening: self.recall_evening.apply(current.recall_evening),
            portion_size: self.portion_size.apply(current.portion_size),
            appetite: self.appetite.apply(current.appetite),
            appetite_score_0_10: self.appetite_score_0_10.apply(current.appetite_score_0_10),
            proportion_of_usual_intake_percent: self.proportion_of_usual_intake_percent.apply(current.proportion_of_usual_intake_percent),
            meals_out_per_week: self.meals_out_per_week.apply(current.meals_out_per_week),
            takeaways_per_week: self.takeaways_per_week.apply(current.takeaways_per_week),
            food_diary_completed: self.food_diary_completed.apply(current.food_diary_completed),
            estimated_energy_intake_kcal: self.estimated_energy_intake_kcal.apply(current.estimated_energy_intake_kcal),
            estimated_protein_intake_g: self.estimated_protein_intake_g.apply(current.estimated_protein_intake_g),
            eats_alone: self.eats_alone.apply(current.eats_alone),
            dietary_recall_notes: self.dietary_recall_notes.apply(current.dietary_recall_notes),
            fluid_intake_ml_per_day: self.fluid_intake_ml_per_day.apply(current.fluid_intake_ml_per_day),
            fluid_types: self.fluid_types.apply(current.fluid_types),
            caffeinated_drinks_per_day: self.caffeinated_drinks_per_day.apply(current.caffeinated_drinks_per_day),
            alcohol_units_per_week: self.alcohol_units_per_week.apply(current.alcohol_units_per_week),
            thickened_fluids: self.thickened_fluids.apply(current.thickened_fluids),
            thickened_fluids_iddsi_level: self.thickened_fluids_iddsi_level.apply(current.thickened_fluids_iddsi_level),
            hydration_signs: self.hydration_signs.apply(current.hydration_signs),
            fluid_restriction: self.fluid_restriction.apply(current.fluid_restriction),
            fluid_restriction_ml_per_day: self.fluid_restriction_ml_per_day.apply(current.fluid_restriction_ml_per_day),
            hydration_notes: self.hydration_notes.apply(current.hydration_notes),
            has_food_allergy: self.has_food_allergy.apply(current.has_food_allergy),
            has_food_intolerance: self.has_food_intolerance.apply(current.has_food_intolerance),
            foods_avoided: self.foods_avoided.apply(current.foods_avoided),
            avoidance_reason: self.avoidance_reason.apply(current.avoidance_reason),
            dislikes: self.dislikes.apply(current.dislikes),
            therapeutic_diet: self.therapeutic_diet.apply(current.therapeutic_diet),
            dietary_pattern: self.dietary_pattern.apply(current.dietary_pattern),
            religious_or_cultural_requirement: self.religious_or_cultural_requirement.apply(current.religious_or_cultural_requirement),
            fasting_practice: self.fasting_practice.apply(current.fasting_practice),
            texture_modified_diet: self.texture_modified_diet.apply(current.texture_modified_diet),
            texture_modified_iddsi_level: self.texture_modified_iddsi_level.apply(current.texture_modified_iddsi_level),
            preferences_notes: self.preferences_notes.apply(current.preferences_notes),
            appetite_change: self.appetite_change.apply(current.appetite_change),
            early_satiety: self.early_satiety.apply(current.early_satiety),
            nausea: self.nausea.apply(current.nausea),
            vomiting: self.vomiting.apply(current.vomiting),
            dysphagia: self.dysphagia.apply(current.dysphagia),
            dysphagia_screen_outcome: self.dysphagia_screen_outcome.apply(current.dysphagia_screen_outcome),
            speech_and_language_therapy: self.speech_and_language_therapy.apply(current.speech_and_language_therapy),
            reflux: self.reflux.apply(current.reflux),
            abdominal_pain: self.abdominal_pain.apply(current.abdominal_pain),
            bloating: self.bloating.apply(current.bloating),
            bowel_frequency_per_week: self.bowel_frequency_per_week.apply(current.bowel_frequency_per_week),
            bristol_stool_type: self.bristol_stool_type.apply(current.bristol_stool_type),
            constipation: self.constipation.apply(current.constipation),
            diarrhoea: self.diarrhoea.apply(current.diarrhoea),
            stoma_present: self.stoma_present.apply(current.stoma_present),
            stoma_output_ml_per_day: self.stoma_output_ml_per_day.apply(current.stoma_output_ml_per_day),
            malabsorption_signs: self.malabsorption_signs.apply(current.malabsorption_signs),
            gastrointestinal_notes: self.gastrointestinal_notes.apply(current.gastrointestinal_notes),
            living_situation: self.living_situation.apply(current.living_situation),
            who_shops: self.who_shops.apply(current.who_shops),
            who_cooks: self.who_cooks.apply(current.who_cooks),
            cooking_skills: self.cooking_skills.apply(current.cooking_skills),
            cooking_confidence_0_10: self.cooking_confidence_0_10.apply(current.cooking_confidence_0_10),
            has_cooker: self.has_cooker.apply(current.has_cooker),
            has_fridge: self.has_fridge.apply(current.has_fridge),
            has_freezer: self.has_freezer.apply(current.has_freezer),
            has_microwave: self.has_microwave.apply(current.has_microwave),
            food_budget_per_week: self.food_budget_per_week.apply(current.food_budget_per_week),
            worried_food_would_run_out: self.worried_food_would_run_out.apply(current.worried_food_would_run_out),
            skipped_meals_for_money: self.skipped_meals_for_money.apply(current.skipped_meals_for_money),
            uses_food_bank: self.uses_food_bank.apply(current.uses_food_bank),
            access_to_shops: self.access_to_shops.apply(current.access_to_shops),
            has_transport: self.has_transport.apply(current.has_transport),
            work_pattern: self.work_pattern.apply(current.work_pattern),
            meal_support: self.meal_support.apply(current.meal_support),
            social_support: self.social_support.apply(current.social_support),
            environment_notes: self.environment_notes.apply(current.environment_notes),
            activity_level: self.activity_level.apply(current.activity_level),
            exercise_type: self.exercise_type.apply(current.exercise_type),
            exercise_minutes_per_week: self.exercise_minutes_per_week.apply(current.exercise_minutes_per_week),
            sedentary_hours_per_day: self.sedentary_hours_per_day.apply(current.sedentary_hours_per_day),
            mobility: self.mobility.apply(current.mobility),
            falls_in_last_12_months: self.falls_in_last_12_months.apply(current.falls_in_last_12_months),
            sarcf_strength: self.sarcf_strength.apply(current.sarcf_strength),
            sarcf_walking: self.sarcf_walking.apply(current.sarcf_walking),
            sarcf_rising_from_chair: self.sarcf_rising_from_chair.apply(current.sarcf_rising_from_chair),
            sarcf_climbing_stairs: self.sarcf_climbing_stairs.apply(current.sarcf_climbing_stairs),
            sarcf_falls: self.sarcf_falls.apply(current.sarcf_falls),
            eats_independently: self.eats_independently.apply(current.eats_independently),
            feeding_assistance_required: self.feeding_assistance_required.apply(current.feeding_assistance_required),
            function_notes: self.function_notes.apply(current.function_notes),
            motivation_0_10: self.motivation_0_10.apply(current.motivation_0_10),
            stage_of_change: self.stage_of_change.apply(current.stage_of_change),
            self_efficacy_0_10: self.self_efficacy_0_10.apply(current.self_efficacy_0_10),
            previous_attempts: self.previous_attempts.apply(current.previous_attempts),
            barriers: self.barriers.apply(current.barriers),
            scoff_make_yourself_sick: self.scoff_make_yourself_sick.apply(current.scoff_make_yourself_sick),
            scoff_lost_control: self.scoff_lost_control.apply(current.scoff_lost_control),
            scoff_lost_one_stone: self.scoff_lost_one_stone.apply(current.scoff_lost_one_stone),
            scoff_believe_yourself_fat: self.scoff_believe_yourself_fat.apply(current.scoff_believe_yourself_fat),
            scoff_food_dominates: self.scoff_food_dominates.apply(current.scoff_food_dominates),
            mood: self.mood.apply(current.mood),
            anxiety: self.anxiety.apply(current.anxiety),
            cognitive_impairment: self.cognitive_impairment.apply(current.cognitive_impairment),
            capacity_concern: self.capacity_concern.apply(current.capacity_concern),
            safeguarding_concern: self.safeguarding_concern.apply(current.safeguarding_concern),
            health_literacy: self.health_literacy.apply(current.health_literacy),
            preferred_learning_style: self.preferred_learning_style.apply(current.preferred_learning_style),
            patient_goal_in_own_words: self.patient_goal_in_own_words.apply(current.patient_goal_in_own_words),
            acutely_ill: self.acutely_ill.apply(current.acutely_ill),
            no_nutritional_intake_over_5_days: self.no_nutritional_intake_over_5_days.apply(current.no_nutritional_intake_over_5_days),
            days_of_negligible_intake: self.days_of_negligible_intake.apply(current.days_of_negligible_intake),
            nrs_2002_score: self.nrs_2002_score.apply(current.nrs_2002_score),
            energy_requirement_kcal: self.energy_requirement_kcal.apply(current.energy_requirement_kcal),
            protein_requirement_g: self.protein_requirement_g.apply(current.protein_requirement_g),
            fluid_requirement_ml: self.fluid_requirement_ml.apply(current.fluid_requirement_ml),
            requirement_equation: self.requirement_equation.apply(current.requirement_equation),
            pes_problem: self.pes_problem.apply(current.pes_problem),
            pes_etiology: self.pes_etiology.apply(current.pes_etiology),
            pes_signs_symptoms: self.pes_signs_symptoms.apply(current.pes_signs_symptoms),
            intervention_type: self.intervention_type.apply(current.intervention_type),
            prescribed_supplement: self.prescribed_supplement.apply(current.prescribed_supplement),
            prescribed_supplement_dose: self.prescribed_supplement_dose.apply(current.prescribed_supplement_dose),
            texture_modification_plan: self.texture_modification_plan.apply(current.texture_modification_plan),
            goal_1: self.goal_1.apply(current.goal_1),
            goal_2: self.goal_2.apply(current.goal_2),
            goal_3: self.goal_3.apply(current.goal_3),
            education_provided: self.education_provided.apply(current.education_provided),
            resources_given: self.resources_given.apply(current.resources_given),
            monitoring_indicators: self.monitoring_indicators.apply(current.monitoring_indicators),
            review_interval_weeks: self.review_interval_weeks.apply(current.review_interval_weeks),
            review_date: self.review_date.apply(current.review_date),
            onward_referral: self.onward_referral.apply(current.onward_referral),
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
        .prefix("api/dietic-assessment/dietic_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
