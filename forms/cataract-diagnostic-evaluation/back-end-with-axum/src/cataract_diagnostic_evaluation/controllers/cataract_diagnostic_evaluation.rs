#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::cataract_diagnostic_evaluations::Model;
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
    pub blurred_vision: String,
    pub glare_or_halos: String,
    pub night_driving_difficulty: String,
    pub faded_colour_perception: String,
    pub frequent_prescription_changes: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub symptom_duration_months: Option<f64>,
    pub symptom_laterality: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_complaint_notes: String,
    pub history_diabetes: String,
    pub history_prior_eye_surgery: String,
    pub history_prior_eye_surgery_detail: String,
    pub history_ocular_trauma: String,
    pub history_uveitis: String,
    pub history_steroid_use: String,
    pub history_family_cataract: String,
    pub history_smoking_status: String,
    pub history_high_uv_exposure: String,
    pub history_high_myopia: String,
    #[validate(length(max = TEXT_MAX))]
    pub medical_history_notes: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub unaided_va_logmar_right: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub unaided_va_logmar_left: Option<f64>,
    pub unaided_va_snellen_right: String,
    pub unaided_va_snellen_left: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub best_corrected_va_logmar_right: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub best_corrected_va_logmar_left: Option<f64>,
    pub best_corrected_va_snellen_right: String,
    pub best_corrected_va_snellen_left: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub pinhole_va_logmar_right: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub pinhole_va_logmar_left: Option<f64>,
    pub pinhole_va_snellen_right: String,
    pub pinhole_va_snellen_left: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub refraction_sphere_right: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub refraction_sphere_left: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub refraction_cylinder_right: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub refraction_cylinder_left: Option<f64>,
    pub refraction_axis_right: Option<i32>,
    pub refraction_axis_left: Option<i32>,
    pub refraction_stability: String,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_no_right: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_no_left: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_nc_right: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_nc_left: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_c_right: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_c_left: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_p_right: Option<f64>,
    #[validate(range(min = -9.9, max = 9.9))]
    pub locs_iii_p_left: Option<f64>,
    pub cataract_type_right: String,
    pub cataract_type_left: String,
    pub anterior_chamber_depth_right: String,
    pub anterior_chamber_depth_left: String,
    pub corneal_clarity_right: String,
    pub corneal_clarity_left: String,
    pub pupil_reaction_right: String,
    pub pupil_reaction_left: String,
    pub glare_acuity_result_right: String,
    pub glare_acuity_result_left: String,
    pub glare_functional_impact: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub intraocular_pressure_right_mmhg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub intraocular_pressure_left_mmhg: Option<f64>,
    pub tonometry_method: String,
    pub dilated_fundus_exam_performed: String,
    #[validate(range(min = -9.99, max = 9.99))]
    pub optic_disc_cup_disc_ratio_right: Option<f64>,
    #[validate(range(min = -9.99, max = 9.99))]
    pub optic_disc_cup_disc_ratio_left: Option<f64>,
    pub macula_findings_right: String,
    pub macula_findings_left: String,
    #[validate(length(max = TEXT_MAX))]
    pub retinal_findings_right: String,
    #[validate(length(max = TEXT_MAX))]
    pub retinal_findings_left: String,
    pub view_obscured_by_cataract_right: String,
    pub view_obscured_by_cataract_left: String,
    pub glaucoma_suspected: String,
    #[validate(length(max = TEXT_MAX))]
    pub glaucoma_notes: String,
    pub amd_suspected: String,
    #[validate(length(max = TEXT_MAX))]
    pub amd_notes: String,
    pub diabetic_retinopathy_suspected: String,
    #[validate(length(max = TEXT_MAX))]
    pub diabetic_retinopathy_notes: String,
    pub biometry_performed: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub axial_length_right_mm: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub axial_length_left_mm: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub keratometry_k1_right: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub keratometry_k1_left: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub keratometry_k2_right: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub keratometry_k2_left: Option<f64>,
    pub oct_performed: String,
    #[validate(length(max = TEXT_MAX))]
    pub oct_findings: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub calculated_iol_power_right: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub calculated_iol_power_left: Option<f64>,
    pub functional_difficulty_reading: Option<i32>,
    pub functional_difficulty_driving: Option<i32>,
    pub functional_difficulty_daily_activities: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub functional_impact_notes: String,
    pub management_recommendation: String,
    pub eye_for_surgery: String,
    pub risks_benefits_counselled: String,
    pub consent_discussed: String,
    #[validate(length(max = TEXT_MAX))]
    pub management_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO cataract_diagnostic_evaluations (patient_id, clinician_id, \
            status, assessment_date, assessment_time, blurred_vision, glare_or_halos, \
            night_driving_difficulty, faded_colour_perception, \
            frequent_prescription_changes, symptom_duration_months, symptom_laterality, \
            presenting_complaint_notes, history_diabetes, history_prior_eye_surgery, \
            history_prior_eye_surgery_detail, history_ocular_trauma, history_uveitis, \
            history_steroid_use, history_family_cataract, history_smoking_status, \
            history_high_uv_exposure, history_high_myopia, medical_history_notes, \
            unaided_va_logmar_right, unaided_va_logmar_left, unaided_va_snellen_right, \
            unaided_va_snellen_left, best_corrected_va_logmar_right, \
            best_corrected_va_logmar_left, best_corrected_va_snellen_right, \
            best_corrected_va_snellen_left, pinhole_va_logmar_right, \
            pinhole_va_logmar_left, pinhole_va_snellen_right, pinhole_va_snellen_left, \
            refraction_sphere_right, refraction_sphere_left, refraction_cylinder_right, \
            refraction_cylinder_left, refraction_axis_right, refraction_axis_left, \
            refraction_stability, locs_iii_no_right, locs_iii_no_left, \
            locs_iii_nc_right, locs_iii_nc_left, locs_iii_c_right, locs_iii_c_left, \
            locs_iii_p_right, locs_iii_p_left, cataract_type_right, cataract_type_left, \
            anterior_chamber_depth_right, anterior_chamber_depth_left, \
            corneal_clarity_right, corneal_clarity_left, pupil_reaction_right, \
            pupil_reaction_left, glare_acuity_result_right, glare_acuity_result_left, \
            glare_functional_impact, intraocular_pressure_right_mmhg, \
            intraocular_pressure_left_mmhg, tonometry_method, \
            dilated_fundus_exam_performed, optic_disc_cup_disc_ratio_right, \
            optic_disc_cup_disc_ratio_left, macula_findings_right, macula_findings_left, \
            retinal_findings_right, retinal_findings_left, \
            view_obscured_by_cataract_right, view_obscured_by_cataract_left, \
            glaucoma_suspected, glaucoma_notes, amd_suspected, amd_notes, \
            diabetic_retinopathy_suspected, diabetic_retinopathy_notes, \
            biometry_performed, axial_length_right_mm, axial_length_left_mm, \
            keratometry_k1_right, keratometry_k1_left, keratometry_k2_right, \
            keratometry_k2_left, oct_performed, oct_findings, \
            calculated_iol_power_right, calculated_iol_power_left, \
            functional_difficulty_reading, functional_difficulty_driving, \
            functional_difficulty_daily_activities, functional_impact_notes, \
            management_recommendation, eye_for_surgery, risks_benefits_counselled, \
            consent_discussed, management_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, \
            $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, \
            $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, \
            $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, \
            $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, $79, $80, $81, $82, $83, \
            $84, $85, $86, $87, $88, $89, $90, $91, $92, $93, $94, $95, $96, $97, $98, \
            $99, $100) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.blurred_vision)
        .bind(&self.glare_or_halos)
        .bind(&self.night_driving_difficulty)
        .bind(&self.faded_colour_perception)
        .bind(&self.frequent_prescription_changes)
        .bind(self.symptom_duration_months)
        .bind(&self.symptom_laterality)
        .bind(&self.presenting_complaint_notes)
        .bind(&self.history_diabetes)
        .bind(&self.history_prior_eye_surgery)
        .bind(&self.history_prior_eye_surgery_detail)
        .bind(&self.history_ocular_trauma)
        .bind(&self.history_uveitis)
        .bind(&self.history_steroid_use)
        .bind(&self.history_family_cataract)
        .bind(&self.history_smoking_status)
        .bind(&self.history_high_uv_exposure)
        .bind(&self.history_high_myopia)
        .bind(&self.medical_history_notes)
        .bind(self.unaided_va_logmar_right)
        .bind(self.unaided_va_logmar_left)
        .bind(&self.unaided_va_snellen_right)
        .bind(&self.unaided_va_snellen_left)
        .bind(self.best_corrected_va_logmar_right)
        .bind(self.best_corrected_va_logmar_left)
        .bind(&self.best_corrected_va_snellen_right)
        .bind(&self.best_corrected_va_snellen_left)
        .bind(self.pinhole_va_logmar_right)
        .bind(self.pinhole_va_logmar_left)
        .bind(&self.pinhole_va_snellen_right)
        .bind(&self.pinhole_va_snellen_left)
        .bind(self.refraction_sphere_right)
        .bind(self.refraction_sphere_left)
        .bind(self.refraction_cylinder_right)
        .bind(self.refraction_cylinder_left)
        .bind(self.refraction_axis_right)
        .bind(self.refraction_axis_left)
        .bind(&self.refraction_stability)
        .bind(self.locs_iii_no_right)
        .bind(self.locs_iii_no_left)
        .bind(self.locs_iii_nc_right)
        .bind(self.locs_iii_nc_left)
        .bind(self.locs_iii_c_right)
        .bind(self.locs_iii_c_left)
        .bind(self.locs_iii_p_right)
        .bind(self.locs_iii_p_left)
        .bind(&self.cataract_type_right)
        .bind(&self.cataract_type_left)
        .bind(&self.anterior_chamber_depth_right)
        .bind(&self.anterior_chamber_depth_left)
        .bind(&self.corneal_clarity_right)
        .bind(&self.corneal_clarity_left)
        .bind(&self.pupil_reaction_right)
        .bind(&self.pupil_reaction_left)
        .bind(&self.glare_acuity_result_right)
        .bind(&self.glare_acuity_result_left)
        .bind(&self.glare_functional_impact)
        .bind(self.intraocular_pressure_right_mmhg)
        .bind(self.intraocular_pressure_left_mmhg)
        .bind(&self.tonometry_method)
        .bind(&self.dilated_fundus_exam_performed)
        .bind(self.optic_disc_cup_disc_ratio_right)
        .bind(self.optic_disc_cup_disc_ratio_left)
        .bind(&self.macula_findings_right)
        .bind(&self.macula_findings_left)
        .bind(&self.retinal_findings_right)
        .bind(&self.retinal_findings_left)
        .bind(&self.view_obscured_by_cataract_right)
        .bind(&self.view_obscured_by_cataract_left)
        .bind(&self.glaucoma_suspected)
        .bind(&self.glaucoma_notes)
        .bind(&self.amd_suspected)
        .bind(&self.amd_notes)
        .bind(&self.diabetic_retinopathy_suspected)
        .bind(&self.diabetic_retinopathy_notes)
        .bind(&self.biometry_performed)
        .bind(self.axial_length_right_mm)
        .bind(self.axial_length_left_mm)
        .bind(self.keratometry_k1_right)
        .bind(self.keratometry_k1_left)
        .bind(self.keratometry_k2_right)
        .bind(self.keratometry_k2_left)
        .bind(&self.oct_performed)
        .bind(&self.oct_findings)
        .bind(self.calculated_iol_power_right)
        .bind(self.calculated_iol_power_left)
        .bind(self.functional_difficulty_reading)
        .bind(self.functional_difficulty_driving)
        .bind(self.functional_difficulty_daily_activities)
        .bind(&self.functional_impact_notes)
        .bind(&self.management_recommendation)
        .bind(&self.eye_for_surgery)
        .bind(&self.risks_benefits_counselled)
        .bind(&self.consent_discussed)
        .bind(&self.management_notes)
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
            "UPDATE cataract_diagnostic_evaluations SET patient_id = $2, clinician_id = \
            $3, status = $4, assessment_date = $5, assessment_time = $6, blurred_vision \
            = $7, glare_or_halos = $8, night_driving_difficulty = $9, \
            faded_colour_perception = $10, frequent_prescription_changes = $11, \
            symptom_duration_months = $12, symptom_laterality = $13, \
            presenting_complaint_notes = $14, history_diabetes = $15, \
            history_prior_eye_surgery = $16, history_prior_eye_surgery_detail = $17, \
            history_ocular_trauma = $18, history_uveitis = $19, history_steroid_use = \
            $20, history_family_cataract = $21, history_smoking_status = $22, \
            history_high_uv_exposure = $23, history_high_myopia = $24, \
            medical_history_notes = $25, unaided_va_logmar_right = $26, \
            unaided_va_logmar_left = $27, unaided_va_snellen_right = $28, \
            unaided_va_snellen_left = $29, best_corrected_va_logmar_right = $30, \
            best_corrected_va_logmar_left = $31, best_corrected_va_snellen_right = $32, \
            best_corrected_va_snellen_left = $33, pinhole_va_logmar_right = $34, \
            pinhole_va_logmar_left = $35, pinhole_va_snellen_right = $36, \
            pinhole_va_snellen_left = $37, refraction_sphere_right = $38, \
            refraction_sphere_left = $39, refraction_cylinder_right = $40, \
            refraction_cylinder_left = $41, refraction_axis_right = $42, \
            refraction_axis_left = $43, refraction_stability = $44, locs_iii_no_right = \
            $45, locs_iii_no_left = $46, locs_iii_nc_right = $47, locs_iii_nc_left = \
            $48, locs_iii_c_right = $49, locs_iii_c_left = $50, locs_iii_p_right = $51, \
            locs_iii_p_left = $52, cataract_type_right = $53, cataract_type_left = $54, \
            anterior_chamber_depth_right = $55, anterior_chamber_depth_left = $56, \
            corneal_clarity_right = $57, corneal_clarity_left = $58, \
            pupil_reaction_right = $59, pupil_reaction_left = $60, \
            glare_acuity_result_right = $61, glare_acuity_result_left = $62, \
            glare_functional_impact = $63, intraocular_pressure_right_mmhg = $64, \
            intraocular_pressure_left_mmhg = $65, tonometry_method = $66, \
            dilated_fundus_exam_performed = $67, optic_disc_cup_disc_ratio_right = $68, \
            optic_disc_cup_disc_ratio_left = $69, macula_findings_right = $70, \
            macula_findings_left = $71, retinal_findings_right = $72, \
            retinal_findings_left = $73, view_obscured_by_cataract_right = $74, \
            view_obscured_by_cataract_left = $75, glaucoma_suspected = $76, \
            glaucoma_notes = $77, amd_suspected = $78, amd_notes = $79, \
            diabetic_retinopathy_suspected = $80, diabetic_retinopathy_notes = $81, \
            biometry_performed = $82, axial_length_right_mm = $83, axial_length_left_mm \
            = $84, keratometry_k1_right = $85, keratometry_k1_left = $86, \
            keratometry_k2_right = $87, keratometry_k2_left = $88, oct_performed = $89, \
            oct_findings = $90, calculated_iol_power_right = $91, \
            calculated_iol_power_left = $92, functional_difficulty_reading = $93, \
            functional_difficulty_driving = $94, functional_difficulty_daily_activities \
            = $95, functional_impact_notes = $96, management_recommendation = $97, \
            eye_for_surgery = $98, risks_benefits_counselled = $99, consent_discussed = \
            $100, management_notes = $101, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($102::timestamptz IS NULL OR updated_at = $102) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(&self.blurred_vision)
        .bind(&self.glare_or_halos)
        .bind(&self.night_driving_difficulty)
        .bind(&self.faded_colour_perception)
        .bind(&self.frequent_prescription_changes)
        .bind(self.symptom_duration_months)
        .bind(&self.symptom_laterality)
        .bind(&self.presenting_complaint_notes)
        .bind(&self.history_diabetes)
        .bind(&self.history_prior_eye_surgery)
        .bind(&self.history_prior_eye_surgery_detail)
        .bind(&self.history_ocular_trauma)
        .bind(&self.history_uveitis)
        .bind(&self.history_steroid_use)
        .bind(&self.history_family_cataract)
        .bind(&self.history_smoking_status)
        .bind(&self.history_high_uv_exposure)
        .bind(&self.history_high_myopia)
        .bind(&self.medical_history_notes)
        .bind(self.unaided_va_logmar_right)
        .bind(self.unaided_va_logmar_left)
        .bind(&self.unaided_va_snellen_right)
        .bind(&self.unaided_va_snellen_left)
        .bind(self.best_corrected_va_logmar_right)
        .bind(self.best_corrected_va_logmar_left)
        .bind(&self.best_corrected_va_snellen_right)
        .bind(&self.best_corrected_va_snellen_left)
        .bind(self.pinhole_va_logmar_right)
        .bind(self.pinhole_va_logmar_left)
        .bind(&self.pinhole_va_snellen_right)
        .bind(&self.pinhole_va_snellen_left)
        .bind(self.refraction_sphere_right)
        .bind(self.refraction_sphere_left)
        .bind(self.refraction_cylinder_right)
        .bind(self.refraction_cylinder_left)
        .bind(self.refraction_axis_right)
        .bind(self.refraction_axis_left)
        .bind(&self.refraction_stability)
        .bind(self.locs_iii_no_right)
        .bind(self.locs_iii_no_left)
        .bind(self.locs_iii_nc_right)
        .bind(self.locs_iii_nc_left)
        .bind(self.locs_iii_c_right)
        .bind(self.locs_iii_c_left)
        .bind(self.locs_iii_p_right)
        .bind(self.locs_iii_p_left)
        .bind(&self.cataract_type_right)
        .bind(&self.cataract_type_left)
        .bind(&self.anterior_chamber_depth_right)
        .bind(&self.anterior_chamber_depth_left)
        .bind(&self.corneal_clarity_right)
        .bind(&self.corneal_clarity_left)
        .bind(&self.pupil_reaction_right)
        .bind(&self.pupil_reaction_left)
        .bind(&self.glare_acuity_result_right)
        .bind(&self.glare_acuity_result_left)
        .bind(&self.glare_functional_impact)
        .bind(self.intraocular_pressure_right_mmhg)
        .bind(self.intraocular_pressure_left_mmhg)
        .bind(&self.tonometry_method)
        .bind(&self.dilated_fundus_exam_performed)
        .bind(self.optic_disc_cup_disc_ratio_right)
        .bind(self.optic_disc_cup_disc_ratio_left)
        .bind(&self.macula_findings_right)
        .bind(&self.macula_findings_left)
        .bind(&self.retinal_findings_right)
        .bind(&self.retinal_findings_left)
        .bind(&self.view_obscured_by_cataract_right)
        .bind(&self.view_obscured_by_cataract_left)
        .bind(&self.glaucoma_suspected)
        .bind(&self.glaucoma_notes)
        .bind(&self.amd_suspected)
        .bind(&self.amd_notes)
        .bind(&self.diabetic_retinopathy_suspected)
        .bind(&self.diabetic_retinopathy_notes)
        .bind(&self.biometry_performed)
        .bind(self.axial_length_right_mm)
        .bind(self.axial_length_left_mm)
        .bind(self.keratometry_k1_right)
        .bind(self.keratometry_k1_left)
        .bind(self.keratometry_k2_right)
        .bind(self.keratometry_k2_left)
        .bind(&self.oct_performed)
        .bind(&self.oct_findings)
        .bind(self.calculated_iol_power_right)
        .bind(self.calculated_iol_power_left)
        .bind(self.functional_difficulty_reading)
        .bind(self.functional_difficulty_driving)
        .bind(self.functional_difficulty_daily_activities)
        .bind(&self.functional_impact_notes)
        .bind(&self.management_recommendation)
        .bind(&self.eye_for_surgery)
        .bind(&self.risks_benefits_counselled)
        .bind(&self.consent_discussed)
        .bind(&self.management_notes)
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
    pub blurred_vision: PatchValue<String>,
    #[serde(default)]
    pub glare_or_halos: PatchValue<String>,
    #[serde(default)]
    pub night_driving_difficulty: PatchValue<String>,
    #[serde(default)]
    pub faded_colour_perception: PatchValue<String>,
    #[serde(default)]
    pub frequent_prescription_changes: PatchValue<String>,
    #[serde(default)]
    pub symptom_duration_months: PatchNullable<f64>,
    #[serde(default)]
    pub symptom_laterality: PatchValue<String>,
    #[serde(default)]
    pub presenting_complaint_notes: PatchValue<String>,
    #[serde(default)]
    pub history_diabetes: PatchValue<String>,
    #[serde(default)]
    pub history_prior_eye_surgery: PatchValue<String>,
    #[serde(default)]
    pub history_prior_eye_surgery_detail: PatchValue<String>,
    #[serde(default)]
    pub history_ocular_trauma: PatchValue<String>,
    #[serde(default)]
    pub history_uveitis: PatchValue<String>,
    #[serde(default)]
    pub history_steroid_use: PatchValue<String>,
    #[serde(default)]
    pub history_family_cataract: PatchValue<String>,
    #[serde(default)]
    pub history_smoking_status: PatchValue<String>,
    #[serde(default)]
    pub history_high_uv_exposure: PatchValue<String>,
    #[serde(default)]
    pub history_high_myopia: PatchValue<String>,
    #[serde(default)]
    pub medical_history_notes: PatchValue<String>,
    #[serde(default)]
    pub unaided_va_logmar_right: PatchNullable<f64>,
    #[serde(default)]
    pub unaided_va_logmar_left: PatchNullable<f64>,
    #[serde(default)]
    pub unaided_va_snellen_right: PatchValue<String>,
    #[serde(default)]
    pub unaided_va_snellen_left: PatchValue<String>,
    #[serde(default)]
    pub best_corrected_va_logmar_right: PatchNullable<f64>,
    #[serde(default)]
    pub best_corrected_va_logmar_left: PatchNullable<f64>,
    #[serde(default)]
    pub best_corrected_va_snellen_right: PatchValue<String>,
    #[serde(default)]
    pub best_corrected_va_snellen_left: PatchValue<String>,
    #[serde(default)]
    pub pinhole_va_logmar_right: PatchNullable<f64>,
    #[serde(default)]
    pub pinhole_va_logmar_left: PatchNullable<f64>,
    #[serde(default)]
    pub pinhole_va_snellen_right: PatchValue<String>,
    #[serde(default)]
    pub pinhole_va_snellen_left: PatchValue<String>,
    #[serde(default)]
    pub refraction_sphere_right: PatchNullable<f64>,
    #[serde(default)]
    pub refraction_sphere_left: PatchNullable<f64>,
    #[serde(default)]
    pub refraction_cylinder_right: PatchNullable<f64>,
    #[serde(default)]
    pub refraction_cylinder_left: PatchNullable<f64>,
    #[serde(default)]
    pub refraction_axis_right: PatchNullable<i32>,
    #[serde(default)]
    pub refraction_axis_left: PatchNullable<i32>,
    #[serde(default)]
    pub refraction_stability: PatchValue<String>,
    #[serde(default)]
    pub locs_iii_no_right: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_no_left: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_nc_right: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_nc_left: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_c_right: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_c_left: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_p_right: PatchNullable<f64>,
    #[serde(default)]
    pub locs_iii_p_left: PatchNullable<f64>,
    #[serde(default)]
    pub cataract_type_right: PatchValue<String>,
    #[serde(default)]
    pub cataract_type_left: PatchValue<String>,
    #[serde(default)]
    pub anterior_chamber_depth_right: PatchValue<String>,
    #[serde(default)]
    pub anterior_chamber_depth_left: PatchValue<String>,
    #[serde(default)]
    pub corneal_clarity_right: PatchValue<String>,
    #[serde(default)]
    pub corneal_clarity_left: PatchValue<String>,
    #[serde(default)]
    pub pupil_reaction_right: PatchValue<String>,
    #[serde(default)]
    pub pupil_reaction_left: PatchValue<String>,
    #[serde(default)]
    pub glare_acuity_result_right: PatchValue<String>,
    #[serde(default)]
    pub glare_acuity_result_left: PatchValue<String>,
    #[serde(default)]
    pub glare_functional_impact: PatchValue<String>,
    #[serde(default)]
    pub intraocular_pressure_right_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub intraocular_pressure_left_mmhg: PatchNullable<f64>,
    #[serde(default)]
    pub tonometry_method: PatchValue<String>,
    #[serde(default)]
    pub dilated_fundus_exam_performed: PatchValue<String>,
    #[serde(default)]
    pub optic_disc_cup_disc_ratio_right: PatchNullable<f64>,
    #[serde(default)]
    pub optic_disc_cup_disc_ratio_left: PatchNullable<f64>,
    #[serde(default)]
    pub macula_findings_right: PatchValue<String>,
    #[serde(default)]
    pub macula_findings_left: PatchValue<String>,
    #[serde(default)]
    pub retinal_findings_right: PatchValue<String>,
    #[serde(default)]
    pub retinal_findings_left: PatchValue<String>,
    #[serde(default)]
    pub view_obscured_by_cataract_right: PatchValue<String>,
    #[serde(default)]
    pub view_obscured_by_cataract_left: PatchValue<String>,
    #[serde(default)]
    pub glaucoma_suspected: PatchValue<String>,
    #[serde(default)]
    pub glaucoma_notes: PatchValue<String>,
    #[serde(default)]
    pub amd_suspected: PatchValue<String>,
    #[serde(default)]
    pub amd_notes: PatchValue<String>,
    #[serde(default)]
    pub diabetic_retinopathy_suspected: PatchValue<String>,
    #[serde(default)]
    pub diabetic_retinopathy_notes: PatchValue<String>,
    #[serde(default)]
    pub biometry_performed: PatchValue<String>,
    #[serde(default)]
    pub axial_length_right_mm: PatchNullable<f64>,
    #[serde(default)]
    pub axial_length_left_mm: PatchNullable<f64>,
    #[serde(default)]
    pub keratometry_k1_right: PatchNullable<f64>,
    #[serde(default)]
    pub keratometry_k1_left: PatchNullable<f64>,
    #[serde(default)]
    pub keratometry_k2_right: PatchNullable<f64>,
    #[serde(default)]
    pub keratometry_k2_left: PatchNullable<f64>,
    #[serde(default)]
    pub oct_performed: PatchValue<String>,
    #[serde(default)]
    pub oct_findings: PatchValue<String>,
    #[serde(default)]
    pub calculated_iol_power_right: PatchNullable<f64>,
    #[serde(default)]
    pub calculated_iol_power_left: PatchNullable<f64>,
    #[serde(default)]
    pub functional_difficulty_reading: PatchNullable<i32>,
    #[serde(default)]
    pub functional_difficulty_driving: PatchNullable<i32>,
    #[serde(default)]
    pub functional_difficulty_daily_activities: PatchNullable<i32>,
    #[serde(default)]
    pub functional_impact_notes: PatchValue<String>,
    #[serde(default)]
    pub management_recommendation: PatchValue<String>,
    #[serde(default)]
    pub eye_for_surgery: PatchValue<String>,
    #[serde(default)]
    pub risks_benefits_counselled: PatchValue<String>,
    #[serde(default)]
    pub consent_discussed: PatchValue<String>,
    #[serde(default)]
    pub management_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            blurred_vision: self.blurred_vision.apply(current.blurred_vision),
            glare_or_halos: self.glare_or_halos.apply(current.glare_or_halos),
            night_driving_difficulty: self.night_driving_difficulty.apply(current.night_driving_difficulty),
            faded_colour_perception: self.faded_colour_perception.apply(current.faded_colour_perception),
            frequent_prescription_changes: self.frequent_prescription_changes.apply(current.frequent_prescription_changes),
            symptom_duration_months: self.symptom_duration_months.apply(current.symptom_duration_months),
            symptom_laterality: self.symptom_laterality.apply(current.symptom_laterality),
            presenting_complaint_notes: self.presenting_complaint_notes.apply(current.presenting_complaint_notes),
            history_diabetes: self.history_diabetes.apply(current.history_diabetes),
            history_prior_eye_surgery: self.history_prior_eye_surgery.apply(current.history_prior_eye_surgery),
            history_prior_eye_surgery_detail: self.history_prior_eye_surgery_detail.apply(current.history_prior_eye_surgery_detail),
            history_ocular_trauma: self.history_ocular_trauma.apply(current.history_ocular_trauma),
            history_uveitis: self.history_uveitis.apply(current.history_uveitis),
            history_steroid_use: self.history_steroid_use.apply(current.history_steroid_use),
            history_family_cataract: self.history_family_cataract.apply(current.history_family_cataract),
            history_smoking_status: self.history_smoking_status.apply(current.history_smoking_status),
            history_high_uv_exposure: self.history_high_uv_exposure.apply(current.history_high_uv_exposure),
            history_high_myopia: self.history_high_myopia.apply(current.history_high_myopia),
            medical_history_notes: self.medical_history_notes.apply(current.medical_history_notes),
            unaided_va_logmar_right: self.unaided_va_logmar_right.apply(current.unaided_va_logmar_right),
            unaided_va_logmar_left: self.unaided_va_logmar_left.apply(current.unaided_va_logmar_left),
            unaided_va_snellen_right: self.unaided_va_snellen_right.apply(current.unaided_va_snellen_right),
            unaided_va_snellen_left: self.unaided_va_snellen_left.apply(current.unaided_va_snellen_left),
            best_corrected_va_logmar_right: self.best_corrected_va_logmar_right.apply(current.best_corrected_va_logmar_right),
            best_corrected_va_logmar_left: self.best_corrected_va_logmar_left.apply(current.best_corrected_va_logmar_left),
            best_corrected_va_snellen_right: self.best_corrected_va_snellen_right.apply(current.best_corrected_va_snellen_right),
            best_corrected_va_snellen_left: self.best_corrected_va_snellen_left.apply(current.best_corrected_va_snellen_left),
            pinhole_va_logmar_right: self.pinhole_va_logmar_right.apply(current.pinhole_va_logmar_right),
            pinhole_va_logmar_left: self.pinhole_va_logmar_left.apply(current.pinhole_va_logmar_left),
            pinhole_va_snellen_right: self.pinhole_va_snellen_right.apply(current.pinhole_va_snellen_right),
            pinhole_va_snellen_left: self.pinhole_va_snellen_left.apply(current.pinhole_va_snellen_left),
            refraction_sphere_right: self.refraction_sphere_right.apply(current.refraction_sphere_right),
            refraction_sphere_left: self.refraction_sphere_left.apply(current.refraction_sphere_left),
            refraction_cylinder_right: self.refraction_cylinder_right.apply(current.refraction_cylinder_right),
            refraction_cylinder_left: self.refraction_cylinder_left.apply(current.refraction_cylinder_left),
            refraction_axis_right: self.refraction_axis_right.apply(current.refraction_axis_right),
            refraction_axis_left: self.refraction_axis_left.apply(current.refraction_axis_left),
            refraction_stability: self.refraction_stability.apply(current.refraction_stability),
            locs_iii_no_right: self.locs_iii_no_right.apply(current.locs_iii_no_right),
            locs_iii_no_left: self.locs_iii_no_left.apply(current.locs_iii_no_left),
            locs_iii_nc_right: self.locs_iii_nc_right.apply(current.locs_iii_nc_right),
            locs_iii_nc_left: self.locs_iii_nc_left.apply(current.locs_iii_nc_left),
            locs_iii_c_right: self.locs_iii_c_right.apply(current.locs_iii_c_right),
            locs_iii_c_left: self.locs_iii_c_left.apply(current.locs_iii_c_left),
            locs_iii_p_right: self.locs_iii_p_right.apply(current.locs_iii_p_right),
            locs_iii_p_left: self.locs_iii_p_left.apply(current.locs_iii_p_left),
            cataract_type_right: self.cataract_type_right.apply(current.cataract_type_right),
            cataract_type_left: self.cataract_type_left.apply(current.cataract_type_left),
            anterior_chamber_depth_right: self.anterior_chamber_depth_right.apply(current.anterior_chamber_depth_right),
            anterior_chamber_depth_left: self.anterior_chamber_depth_left.apply(current.anterior_chamber_depth_left),
            corneal_clarity_right: self.corneal_clarity_right.apply(current.corneal_clarity_right),
            corneal_clarity_left: self.corneal_clarity_left.apply(current.corneal_clarity_left),
            pupil_reaction_right: self.pupil_reaction_right.apply(current.pupil_reaction_right),
            pupil_reaction_left: self.pupil_reaction_left.apply(current.pupil_reaction_left),
            glare_acuity_result_right: self.glare_acuity_result_right.apply(current.glare_acuity_result_right),
            glare_acuity_result_left: self.glare_acuity_result_left.apply(current.glare_acuity_result_left),
            glare_functional_impact: self.glare_functional_impact.apply(current.glare_functional_impact),
            intraocular_pressure_right_mmhg: self.intraocular_pressure_right_mmhg.apply(current.intraocular_pressure_right_mmhg),
            intraocular_pressure_left_mmhg: self.intraocular_pressure_left_mmhg.apply(current.intraocular_pressure_left_mmhg),
            tonometry_method: self.tonometry_method.apply(current.tonometry_method),
            dilated_fundus_exam_performed: self.dilated_fundus_exam_performed.apply(current.dilated_fundus_exam_performed),
            optic_disc_cup_disc_ratio_right: self.optic_disc_cup_disc_ratio_right.apply(current.optic_disc_cup_disc_ratio_right),
            optic_disc_cup_disc_ratio_left: self.optic_disc_cup_disc_ratio_left.apply(current.optic_disc_cup_disc_ratio_left),
            macula_findings_right: self.macula_findings_right.apply(current.macula_findings_right),
            macula_findings_left: self.macula_findings_left.apply(current.macula_findings_left),
            retinal_findings_right: self.retinal_findings_right.apply(current.retinal_findings_right),
            retinal_findings_left: self.retinal_findings_left.apply(current.retinal_findings_left),
            view_obscured_by_cataract_right: self.view_obscured_by_cataract_right.apply(current.view_obscured_by_cataract_right),
            view_obscured_by_cataract_left: self.view_obscured_by_cataract_left.apply(current.view_obscured_by_cataract_left),
            glaucoma_suspected: self.glaucoma_suspected.apply(current.glaucoma_suspected),
            glaucoma_notes: self.glaucoma_notes.apply(current.glaucoma_notes),
            amd_suspected: self.amd_suspected.apply(current.amd_suspected),
            amd_notes: self.amd_notes.apply(current.amd_notes),
            diabetic_retinopathy_suspected: self.diabetic_retinopathy_suspected.apply(current.diabetic_retinopathy_suspected),
            diabetic_retinopathy_notes: self.diabetic_retinopathy_notes.apply(current.diabetic_retinopathy_notes),
            biometry_performed: self.biometry_performed.apply(current.biometry_performed),
            axial_length_right_mm: self.axial_length_right_mm.apply(current.axial_length_right_mm),
            axial_length_left_mm: self.axial_length_left_mm.apply(current.axial_length_left_mm),
            keratometry_k1_right: self.keratometry_k1_right.apply(current.keratometry_k1_right),
            keratometry_k1_left: self.keratometry_k1_left.apply(current.keratometry_k1_left),
            keratometry_k2_right: self.keratometry_k2_right.apply(current.keratometry_k2_right),
            keratometry_k2_left: self.keratometry_k2_left.apply(current.keratometry_k2_left),
            oct_performed: self.oct_performed.apply(current.oct_performed),
            oct_findings: self.oct_findings.apply(current.oct_findings),
            calculated_iol_power_right: self.calculated_iol_power_right.apply(current.calculated_iol_power_right),
            calculated_iol_power_left: self.calculated_iol_power_left.apply(current.calculated_iol_power_left),
            functional_difficulty_reading: self.functional_difficulty_reading.apply(current.functional_difficulty_reading),
            functional_difficulty_driving: self.functional_difficulty_driving.apply(current.functional_difficulty_driving),
            functional_difficulty_daily_activities: self.functional_difficulty_daily_activities.apply(current.functional_difficulty_daily_activities),
            functional_impact_notes: self.functional_impact_notes.apply(current.functional_impact_notes),
            management_recommendation: self.management_recommendation.apply(current.management_recommendation),
            eye_for_surgery: self.eye_for_surgery.apply(current.eye_for_surgery),
            risks_benefits_counselled: self.risks_benefits_counselled.apply(current.risks_benefits_counselled),
            consent_discussed: self.consent_discussed.apply(current.consent_discussed),
            management_notes: self.management_notes.apply(current.management_notes),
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
        .prefix("api/cataract-diagnostic-evaluation/cataract_diagnostic_evaluations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
