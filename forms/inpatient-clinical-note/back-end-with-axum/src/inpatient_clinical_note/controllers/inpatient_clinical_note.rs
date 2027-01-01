//! Inpatient clinical note controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::inpatient_clinical_notes::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Parameters accepted when creating or updating a inpatient clinical note record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Status.
    pub status: String,
    /// Note type.
    pub note_type: String,
    /// Hospital name.
    pub hospital_name: String,
    /// Ward name.
    pub ward_name: String,
    /// Bed number.
    pub bed_number: String,
    /// Note at.
    pub note_at: Option<DateTimeWithTimeZone>,
    /// Author name.
    pub author_name: String,
    /// Author grade.
    pub author_grade: String,
    /// Author registration number.
    pub author_registration_number: String,
    /// Parent specialty.
    pub parent_specialty: String,
    /// Responsible consultant name.
    pub responsible_consultant_name: String,
    /// Consult question.
    #[validate(length(max = TEXT_MAX))]
    pub consult_question: String,
    /// Consult requesting team.
    pub consult_requesting_team: String,
    /// Procedure performed.
    pub procedure_performed: String,
    /// Procedure detail.
    #[validate(length(max = TEXT_MAX))]
    pub procedure_detail: String,
    /// Procedure consent.
    pub procedure_consent: String,
    /// Procedure complications.
    #[validate(length(max = TEXT_MAX))]
    pub procedure_complications: String,
    /// Transfer from ward.
    pub transfer_from_ward: String,
    /// Transfer to ward.
    pub transfer_to_ward: String,
    /// Transfer reason.
    #[validate(length(max = TEXT_MAX))]
    pub transfer_reason: String,
    /// Admission at.
    pub admission_at: Option<DateTimeWithTimeZone>,
    /// Admitting specialty.
    pub admitting_specialty: String,
    /// Admission method.
    pub admission_method: String,
    /// Admission reason.
    #[validate(length(max = TEXT_MAX))]
    pub admission_reason: String,
    /// Interval history.
    #[validate(length(max = TEXT_MAX))]
    pub interval_history: String,
    /// No interval events.
    pub no_interval_events: String,
    /// Overnight events.
    #[validate(length(max = TEXT_MAX))]
    pub overnight_events: String,
    /// Patient reported symptoms.
    #[validate(length(max = TEXT_MAX))]
    pub patient_reported_symptoms: String,
    /// Nursing concerns.
    #[validate(length(max = TEXT_MAX))]
    pub nursing_concerns: String,
    /// Pain score.
    pub pain_score: Option<i32>,
    /// Sleep quality.
    pub sleep_quality: String,
    /// Oral intake.
    pub oral_intake: String,
    /// Bowels last opened.
    #[validate(custom(function = "plausible_date"))]
    pub bowels_last_opened: Option<Date>,
    /// Mobility status.
    pub mobility_status: String,
    /// Observed at.
    pub observed_at: Option<DateTimeWithTimeZone>,
    /// Respiratory rate.
    pub respiratory_rate: Option<i32>,
    /// Oxygen saturation.
    pub oxygen_saturation: Option<i32>,
    /// Spo2 scale.
    pub spo2_scale: String,
    /// Oxygen delivery.
    pub oxygen_delivery: String,
    /// Oxygen flow litres per minute.
    pub oxygen_flow_litres_per_minute: Option<Decimal>,
    /// Systolic blood pressure.
    pub systolic_blood_pressure: Option<i32>,
    /// Diastolic blood pressure.
    pub diastolic_blood_pressure: Option<i32>,
    /// Pulse rate.
    pub pulse_rate: Option<i32>,
    /// Acvpu.
    pub acvpu: String,
    /// Temperature celsius.
    pub temperature_celsius: Option<Decimal>,
    /// News2 total.
    pub news2_total: Option<i32>,
    /// News2 derived total.
    pub news2_derived_total: Option<i32>,
    /// News2 trend.
    pub news2_trend: String,
    /// News2 applicable.
    pub news2_applicable: String,
    /// News2 not applicable reason.
    pub news2_not_applicable_reason: String,
    /// Examination general.
    #[validate(length(max = TEXT_MAX))]
    pub examination_general: String,
    /// Examination cardiovascular.
    #[validate(length(max = TEXT_MAX))]
    pub examination_cardiovascular: String,
    /// Examination respiratory.
    #[validate(length(max = TEXT_MAX))]
    pub examination_respiratory: String,
    /// Examination abdominal.
    #[validate(length(max = TEXT_MAX))]
    pub examination_abdominal: String,
    /// Examination neurological.
    #[validate(length(max = TEXT_MAX))]
    pub examination_neurological: String,
    /// Examination musculoskeletal.
    #[validate(length(max = TEXT_MAX))]
    pub examination_musculoskeletal: String,
    /// Examination skin and wounds.
    #[validate(length(max = TEXT_MAX))]
    pub examination_skin_and_wounds: String,
    /// Examination lines and drains.
    #[validate(length(max = TEXT_MAX))]
    pub examination_lines_and_drains: String,
    /// Examination other.
    #[validate(length(max = TEXT_MAX))]
    pub examination_other: String,
    /// No investigations reviewed.
    pub no_investigations_reviewed: String,
    /// No medication changes.
    pub no_medication_changes: String,
    /// Allergy checked.
    pub allergy_checked: String,
    /// Medicines reconciliation status.
    pub medicines_reconciliation_status: String,
    /// Antimicrobial review status.
    pub antimicrobial_review_status: String,
    /// Antimicrobial review at.
    pub antimicrobial_review_at: Option<DateTimeWithTimeZone>,
    /// Vte status.
    pub vte_status: String,
    /// Vte prophylaxis.
    pub vte_prophylaxis: String,
    /// Vte assessed at.
    pub vte_assessed_at: Option<DateTimeWithTimeZone>,
    /// Vte notes.
    #[validate(length(max = TEXT_MAX))]
    pub vte_notes: String,
    /// Falls risk.
    pub falls_risk: String,
    /// Falls interventions.
    #[validate(length(max = TEXT_MAX))]
    pub falls_interventions: String,
    /// Pressure ulcer risk.
    pub pressure_ulcer_risk: String,
    /// Skin integrity.
    pub skin_integrity: String,
    /// Pressure ulcer grade.
    pub pressure_ulcer_grade: String,
    /// Pressure ulcer sites.
    pub pressure_ulcer_sites: String,
    /// Delirium screen.
    pub delirium_screen: String,
    /// Delirium 4at score.
    pub delirium_4at_score: Option<i32>,
    /// Delirium notes.
    #[validate(length(max = TEXT_MAX))]
    pub delirium_notes: String,
    /// Nutrition screen.
    pub nutrition_screen: String,
    /// Must score.
    pub must_score: Option<i32>,
    /// Nutrition plan.
    #[validate(length(max = TEXT_MAX))]
    pub nutrition_plan: String,
    /// Infection status.
    pub infection_status: String,
    /// Isolation status.
    pub isolation_status: String,
    /// Organism.
    pub organism: String,
    /// Infection precautions.
    #[validate(length(max = TEXT_MAX))]
    pub infection_precautions: String,
    /// Safeguarding concern.
    pub safeguarding_concern: String,
    /// Safeguarding notes.
    #[validate(length(max = TEXT_MAX))]
    pub safeguarding_notes: String,
    /// Safeguarding referral made.
    pub safeguarding_referral_made: String,
    /// Clinical impression.
    #[validate(length(max = TEXT_MAX))]
    pub clinical_impression: String,
    /// Differential diagnosis.
    #[validate(length(max = TEXT_MAX))]
    pub differential_diagnosis: String,
    /// Response to treatment.
    pub response_to_treatment: String,
    /// New oxygen requirement.
    pub new_oxygen_requirement: String,
    /// New confusion.
    pub new_confusion: String,
    /// Sepsis screen.
    pub sepsis_screen: String,
    /// Arrest call.
    pub arrest_call: String,
    /// Critical care referral.
    pub critical_care_referral: String,
    /// New organ support.
    pub new_organ_support: String,
    /// Plan.
    #[validate(length(max = TEXT_MAX))]
    pub plan: String,
    /// Escalation status.
    pub escalation_status: String,
    /// Escalation action.
    #[validate(length(max = TEXT_MAX))]
    pub escalation_action: String,
    /// Ceiling of care.
    pub ceiling_of_care: String,
    /// Respect status.
    pub respect_status: String,
    /// Dnacpr status.
    pub dnacpr_status: String,
    /// Senior review needed.
    pub senior_review_needed: String,
    /// Senior review by.
    pub senior_review_by: String,
    /// Senior review at.
    pub senior_review_at: Option<DateTimeWithTimeZone>,
    /// Estimated discharge date.
    #[validate(custom(function = "plausible_date"))]
    pub estimated_discharge_date: Option<Date>,
    /// Discharge planning notes.
    #[validate(length(max = TEXT_MAX))]
    pub discharge_planning_notes: String,
    /// Family communication.
    #[validate(length(max = TEXT_MAX))]
    pub family_communication: String,
    /// Patient communication.
    #[validate(length(max = TEXT_MAX))]
    pub patient_communication: String,
    /// Team handover.
    #[validate(length(max = TEXT_MAX))]
    pub team_handover: String,
    /// Consent status.
    pub consent_status: String,
    /// Capacity assessed.
    pub capacity_assessed: String,
    /// Capacity notes.
    #[validate(length(max = TEXT_MAX))]
    pub capacity_notes: String,
    /// Author override acuity.
    pub author_override_acuity: String,
    /// Author override reason.
    #[validate(length(max = TEXT_MAX))]
    pub author_override_reason: String,
    /// Attestation text.
    #[validate(length(max = TEXT_MAX))]
    pub attestation_text: String,
    /// Electronic signature.
    #[validate(length(max = TEXT_MAX))]
    pub electronic_signature: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
    /// Patient ID.
    pub patient_id: Uuid,
    /// Author ID.
    pub author_id: Uuid,
    /// Responsible consultant ID.
    pub responsible_consultant_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    #[allow(clippy::too_many_lines)] // One bind per column.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO inpatient_clinical_notes (status, note_type, hospital_name, \
            ward_name, bed_number, note_at, author_name, author_grade, \
            author_registration_number, parent_specialty, responsible_consultant_name, \
            consult_question, consult_requesting_team, procedure_performed, \
            procedure_detail, procedure_consent, procedure_complications, \
            transfer_from_ward, transfer_to_ward, transfer_reason, admission_at, \
            admitting_specialty, admission_method, admission_reason, interval_history, \
            no_interval_events, overnight_events, patient_reported_symptoms, \
            nursing_concerns, pain_score, sleep_quality, oral_intake, \
            bowels_last_opened, mobility_status, observed_at, respiratory_rate, \
            oxygen_saturation, spo2_scale, oxygen_delivery, \
            oxygen_flow_litres_per_minute, systolic_blood_pressure, \
            diastolic_blood_pressure, pulse_rate, acvpu, temperature_celsius, \
            news2_total, news2_derived_total, news2_trend, news2_applicable, \
            news2_not_applicable_reason, examination_general, \
            examination_cardiovascular, examination_respiratory, examination_abdominal, \
            examination_neurological, examination_musculoskeletal, \
            examination_skin_and_wounds, examination_lines_and_drains, \
            examination_other, no_investigations_reviewed, no_medication_changes, \
            allergy_checked, medicines_reconciliation_status, \
            antimicrobial_review_status, antimicrobial_review_at, vte_status, \
            vte_prophylaxis, vte_assessed_at, vte_notes, falls_risk, \
            falls_interventions, pressure_ulcer_risk, skin_integrity, \
            pressure_ulcer_grade, pressure_ulcer_sites, delirium_screen, \
            delirium_4at_score, delirium_notes, nutrition_screen, must_score, \
            nutrition_plan, infection_status, isolation_status, organism, \
            infection_precautions, safeguarding_concern, safeguarding_notes, \
            safeguarding_referral_made, clinical_impression, differential_diagnosis, \
            response_to_treatment, new_oxygen_requirement, new_confusion, sepsis_screen, \
            arrest_call, critical_care_referral, new_organ_support, plan, \
            escalation_status, escalation_action, ceiling_of_care, respect_status, \
            dnacpr_status, senior_review_needed, senior_review_by, senior_review_at, \
            estimated_discharge_date, discharge_planning_notes, family_communication, \
            patient_communication, team_handover, consent_status, capacity_assessed, \
            capacity_notes, author_override_acuity, author_override_reason, \
            attestation_text, electronic_signature, signed_at, patient_id, author_id, \
            responsible_consultant_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, \
            $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, \
            $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, \
            $71, $72, $73, $74, $75, $76, $77, $78, $79, $80, $81, $82, $83, $84, $85, \
            $86, $87, $88, $89, $90, $91, $92, $93, $94, $95, $96, $97, $98, $99, $100, \
            $101, $102, $103, $104, $105, $106, $107, $108, $109, $110, $111, $112, \
            $113, $114, $115, $116, $117, $118, $119, $120, $121, $122) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.note_type)
        .bind(&self.hospital_name)
        .bind(&self.ward_name)
        .bind(&self.bed_number)
        .bind(self.note_at)
        .bind(&self.author_name)
        .bind(&self.author_grade)
        .bind(&self.author_registration_number)
        .bind(&self.parent_specialty)
        .bind(&self.responsible_consultant_name)
        .bind(&self.consult_question)
        .bind(&self.consult_requesting_team)
        .bind(&self.procedure_performed)
        .bind(&self.procedure_detail)
        .bind(&self.procedure_consent)
        .bind(&self.procedure_complications)
        .bind(&self.transfer_from_ward)
        .bind(&self.transfer_to_ward)
        .bind(&self.transfer_reason)
        .bind(self.admission_at)
        .bind(&self.admitting_specialty)
        .bind(&self.admission_method)
        .bind(&self.admission_reason)
        .bind(&self.interval_history)
        .bind(&self.no_interval_events)
        .bind(&self.overnight_events)
        .bind(&self.patient_reported_symptoms)
        .bind(&self.nursing_concerns)
        .bind(self.pain_score)
        .bind(&self.sleep_quality)
        .bind(&self.oral_intake)
        .bind(self.bowels_last_opened)
        .bind(&self.mobility_status)
        .bind(self.observed_at)
        .bind(self.respiratory_rate)
        .bind(self.oxygen_saturation)
        .bind(&self.spo2_scale)
        .bind(&self.oxygen_delivery)
        .bind(self.oxygen_flow_litres_per_minute)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.pulse_rate)
        .bind(&self.acvpu)
        .bind(self.temperature_celsius)
        .bind(self.news2_total)
        .bind(self.news2_derived_total)
        .bind(&self.news2_trend)
        .bind(&self.news2_applicable)
        .bind(&self.news2_not_applicable_reason)
        .bind(&self.examination_general)
        .bind(&self.examination_cardiovascular)
        .bind(&self.examination_respiratory)
        .bind(&self.examination_abdominal)
        .bind(&self.examination_neurological)
        .bind(&self.examination_musculoskeletal)
        .bind(&self.examination_skin_and_wounds)
        .bind(&self.examination_lines_and_drains)
        .bind(&self.examination_other)
        .bind(&self.no_investigations_reviewed)
        .bind(&self.no_medication_changes)
        .bind(&self.allergy_checked)
        .bind(&self.medicines_reconciliation_status)
        .bind(&self.antimicrobial_review_status)
        .bind(self.antimicrobial_review_at)
        .bind(&self.vte_status)
        .bind(&self.vte_prophylaxis)
        .bind(self.vte_assessed_at)
        .bind(&self.vte_notes)
        .bind(&self.falls_risk)
        .bind(&self.falls_interventions)
        .bind(&self.pressure_ulcer_risk)
        .bind(&self.skin_integrity)
        .bind(&self.pressure_ulcer_grade)
        .bind(&self.pressure_ulcer_sites)
        .bind(&self.delirium_screen)
        .bind(self.delirium_4at_score)
        .bind(&self.delirium_notes)
        .bind(&self.nutrition_screen)
        .bind(self.must_score)
        .bind(&self.nutrition_plan)
        .bind(&self.infection_status)
        .bind(&self.isolation_status)
        .bind(&self.organism)
        .bind(&self.infection_precautions)
        .bind(&self.safeguarding_concern)
        .bind(&self.safeguarding_notes)
        .bind(&self.safeguarding_referral_made)
        .bind(&self.clinical_impression)
        .bind(&self.differential_diagnosis)
        .bind(&self.response_to_treatment)
        .bind(&self.new_oxygen_requirement)
        .bind(&self.new_confusion)
        .bind(&self.sepsis_screen)
        .bind(&self.arrest_call)
        .bind(&self.critical_care_referral)
        .bind(&self.new_organ_support)
        .bind(&self.plan)
        .bind(&self.escalation_status)
        .bind(&self.escalation_action)
        .bind(&self.ceiling_of_care)
        .bind(&self.respect_status)
        .bind(&self.dnacpr_status)
        .bind(&self.senior_review_needed)
        .bind(&self.senior_review_by)
        .bind(self.senior_review_at)
        .bind(self.estimated_discharge_date)
        .bind(&self.discharge_planning_notes)
        .bind(&self.family_communication)
        .bind(&self.patient_communication)
        .bind(&self.team_handover)
        .bind(&self.consent_status)
        .bind(&self.capacity_assessed)
        .bind(&self.capacity_notes)
        .bind(&self.author_override_acuity)
        .bind(&self.author_override_reason)
        .bind(&self.attestation_text)
        .bind(&self.electronic_signature)
        .bind(self.signed_at)
        .bind(self.patient_id)
        .bind(self.author_id)
        .bind(self.responsible_consultant_id)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    #[allow(clippy::too_many_lines)] // One bind per column.
    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE inpatient_clinical_notes SET status = $2, note_type = $3, \
            hospital_name = $4, ward_name = $5, bed_number = $6, note_at = $7, \
            author_name = $8, author_grade = $9, author_registration_number = $10, \
            parent_specialty = $11, responsible_consultant_name = $12, consult_question \
            = $13, consult_requesting_team = $14, procedure_performed = $15, \
            procedure_detail = $16, procedure_consent = $17, procedure_complications = \
            $18, transfer_from_ward = $19, transfer_to_ward = $20, transfer_reason = \
            $21, admission_at = $22, admitting_specialty = $23, admission_method = $24, \
            admission_reason = $25, interval_history = $26, no_interval_events = $27, \
            overnight_events = $28, patient_reported_symptoms = $29, nursing_concerns = \
            $30, pain_score = $31, sleep_quality = $32, oral_intake = $33, \
            bowels_last_opened = $34, mobility_status = $35, observed_at = $36, \
            respiratory_rate = $37, oxygen_saturation = $38, spo2_scale = $39, \
            oxygen_delivery = $40, oxygen_flow_litres_per_minute = $41, \
            systolic_blood_pressure = $42, diastolic_blood_pressure = $43, pulse_rate = \
            $44, acvpu = $45, temperature_celsius = $46, news2_total = $47, \
            news2_derived_total = $48, news2_trend = $49, news2_applicable = $50, \
            news2_not_applicable_reason = $51, examination_general = $52, \
            examination_cardiovascular = $53, examination_respiratory = $54, \
            examination_abdominal = $55, examination_neurological = $56, \
            examination_musculoskeletal = $57, examination_skin_and_wounds = $58, \
            examination_lines_and_drains = $59, examination_other = $60, \
            no_investigations_reviewed = $61, no_medication_changes = $62, \
            allergy_checked = $63, medicines_reconciliation_status = $64, \
            antimicrobial_review_status = $65, antimicrobial_review_at = $66, vte_status \
            = $67, vte_prophylaxis = $68, vte_assessed_at = $69, vte_notes = $70, \
            falls_risk = $71, falls_interventions = $72, pressure_ulcer_risk = $73, \
            skin_integrity = $74, pressure_ulcer_grade = $75, pressure_ulcer_sites = \
            $76, delirium_screen = $77, delirium_4at_score = $78, delirium_notes = $79, \
            nutrition_screen = $80, must_score = $81, nutrition_plan = $82, \
            infection_status = $83, isolation_status = $84, organism = $85, \
            infection_precautions = $86, safeguarding_concern = $87, safeguarding_notes \
            = $88, safeguarding_referral_made = $89, clinical_impression = $90, \
            differential_diagnosis = $91, response_to_treatment = $92, \
            new_oxygen_requirement = $93, new_confusion = $94, sepsis_screen = $95, \
            arrest_call = $96, critical_care_referral = $97, new_organ_support = $98, \
            plan = $99, escalation_status = $100, escalation_action = $101, \
            ceiling_of_care = $102, respect_status = $103, dnacpr_status = $104, \
            senior_review_needed = $105, senior_review_by = $106, senior_review_at = \
            $107, estimated_discharge_date = $108, discharge_planning_notes = $109, \
            family_communication = $110, patient_communication = $111, team_handover = \
            $112, consent_status = $113, capacity_assessed = $114, capacity_notes = \
            $115, author_override_acuity = $116, author_override_reason = $117, \
            attestation_text = $118, electronic_signature = $119, signed_at = $120, \
            patient_id = $121, author_id = $122, responsible_consultant_id = $123, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($124::timestamptz IS NULL OR updated_at = $124) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.note_type)
        .bind(&self.hospital_name)
        .bind(&self.ward_name)
        .bind(&self.bed_number)
        .bind(self.note_at)
        .bind(&self.author_name)
        .bind(&self.author_grade)
        .bind(&self.author_registration_number)
        .bind(&self.parent_specialty)
        .bind(&self.responsible_consultant_name)
        .bind(&self.consult_question)
        .bind(&self.consult_requesting_team)
        .bind(&self.procedure_performed)
        .bind(&self.procedure_detail)
        .bind(&self.procedure_consent)
        .bind(&self.procedure_complications)
        .bind(&self.transfer_from_ward)
        .bind(&self.transfer_to_ward)
        .bind(&self.transfer_reason)
        .bind(self.admission_at)
        .bind(&self.admitting_specialty)
        .bind(&self.admission_method)
        .bind(&self.admission_reason)
        .bind(&self.interval_history)
        .bind(&self.no_interval_events)
        .bind(&self.overnight_events)
        .bind(&self.patient_reported_symptoms)
        .bind(&self.nursing_concerns)
        .bind(self.pain_score)
        .bind(&self.sleep_quality)
        .bind(&self.oral_intake)
        .bind(self.bowels_last_opened)
        .bind(&self.mobility_status)
        .bind(self.observed_at)
        .bind(self.respiratory_rate)
        .bind(self.oxygen_saturation)
        .bind(&self.spo2_scale)
        .bind(&self.oxygen_delivery)
        .bind(self.oxygen_flow_litres_per_minute)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.pulse_rate)
        .bind(&self.acvpu)
        .bind(self.temperature_celsius)
        .bind(self.news2_total)
        .bind(self.news2_derived_total)
        .bind(&self.news2_trend)
        .bind(&self.news2_applicable)
        .bind(&self.news2_not_applicable_reason)
        .bind(&self.examination_general)
        .bind(&self.examination_cardiovascular)
        .bind(&self.examination_respiratory)
        .bind(&self.examination_abdominal)
        .bind(&self.examination_neurological)
        .bind(&self.examination_musculoskeletal)
        .bind(&self.examination_skin_and_wounds)
        .bind(&self.examination_lines_and_drains)
        .bind(&self.examination_other)
        .bind(&self.no_investigations_reviewed)
        .bind(&self.no_medication_changes)
        .bind(&self.allergy_checked)
        .bind(&self.medicines_reconciliation_status)
        .bind(&self.antimicrobial_review_status)
        .bind(self.antimicrobial_review_at)
        .bind(&self.vte_status)
        .bind(&self.vte_prophylaxis)
        .bind(self.vte_assessed_at)
        .bind(&self.vte_notes)
        .bind(&self.falls_risk)
        .bind(&self.falls_interventions)
        .bind(&self.pressure_ulcer_risk)
        .bind(&self.skin_integrity)
        .bind(&self.pressure_ulcer_grade)
        .bind(&self.pressure_ulcer_sites)
        .bind(&self.delirium_screen)
        .bind(self.delirium_4at_score)
        .bind(&self.delirium_notes)
        .bind(&self.nutrition_screen)
        .bind(self.must_score)
        .bind(&self.nutrition_plan)
        .bind(&self.infection_status)
        .bind(&self.isolation_status)
        .bind(&self.organism)
        .bind(&self.infection_precautions)
        .bind(&self.safeguarding_concern)
        .bind(&self.safeguarding_notes)
        .bind(&self.safeguarding_referral_made)
        .bind(&self.clinical_impression)
        .bind(&self.differential_diagnosis)
        .bind(&self.response_to_treatment)
        .bind(&self.new_oxygen_requirement)
        .bind(&self.new_confusion)
        .bind(&self.sepsis_screen)
        .bind(&self.arrest_call)
        .bind(&self.critical_care_referral)
        .bind(&self.new_organ_support)
        .bind(&self.plan)
        .bind(&self.escalation_status)
        .bind(&self.escalation_action)
        .bind(&self.ceiling_of_care)
        .bind(&self.respect_status)
        .bind(&self.dnacpr_status)
        .bind(&self.senior_review_needed)
        .bind(&self.senior_review_by)
        .bind(self.senior_review_at)
        .bind(self.estimated_discharge_date)
        .bind(&self.discharge_planning_notes)
        .bind(&self.family_communication)
        .bind(&self.patient_communication)
        .bind(&self.team_handover)
        .bind(&self.consent_status)
        .bind(&self.capacity_assessed)
        .bind(&self.capacity_notes)
        .bind(&self.author_override_acuity)
        .bind(&self.author_override_reason)
        .bind(&self.attestation_text)
        .bind(&self.electronic_signature)
        .bind(self.signed_at)
        .bind(self.patient_id)
        .bind(self.author_id)
        .bind(self.responsible_consultant_id)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every inpatient clinical note record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new inpatient clinical note record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Status.
    #[serde(default)]
    pub status: PatchValue<String>,
    /// Note type.
    #[serde(default)]
    pub note_type: PatchValue<String>,
    /// Hospital name.
    #[serde(default)]
    pub hospital_name: PatchValue<String>,
    /// Ward name.
    #[serde(default)]
    pub ward_name: PatchValue<String>,
    /// Bed number.
    #[serde(default)]
    pub bed_number: PatchValue<String>,
    /// Note at.
    #[serde(default)]
    pub note_at: PatchNullable<DateTimeWithTimeZone>,
    /// Author name.
    #[serde(default)]
    pub author_name: PatchValue<String>,
    /// Author grade.
    #[serde(default)]
    pub author_grade: PatchValue<String>,
    /// Author registration number.
    #[serde(default)]
    pub author_registration_number: PatchValue<String>,
    /// Parent specialty.
    #[serde(default)]
    pub parent_specialty: PatchValue<String>,
    /// Responsible consultant name.
    #[serde(default)]
    pub responsible_consultant_name: PatchValue<String>,
    /// Consult question.
    #[serde(default)]
    pub consult_question: PatchValue<String>,
    /// Consult requesting team.
    #[serde(default)]
    pub consult_requesting_team: PatchValue<String>,
    /// Procedure performed.
    #[serde(default)]
    pub procedure_performed: PatchValue<String>,
    /// Procedure detail.
    #[serde(default)]
    pub procedure_detail: PatchValue<String>,
    /// Procedure consent.
    #[serde(default)]
    pub procedure_consent: PatchValue<String>,
    /// Procedure complications.
    #[serde(default)]
    pub procedure_complications: PatchValue<String>,
    /// Transfer from ward.
    #[serde(default)]
    pub transfer_from_ward: PatchValue<String>,
    /// Transfer to ward.
    #[serde(default)]
    pub transfer_to_ward: PatchValue<String>,
    /// Transfer reason.
    #[serde(default)]
    pub transfer_reason: PatchValue<String>,
    /// Admission at.
    #[serde(default)]
    pub admission_at: PatchNullable<DateTimeWithTimeZone>,
    /// Admitting specialty.
    #[serde(default)]
    pub admitting_specialty: PatchValue<String>,
    /// Admission method.
    #[serde(default)]
    pub admission_method: PatchValue<String>,
    /// Admission reason.
    #[serde(default)]
    pub admission_reason: PatchValue<String>,
    /// Interval history.
    #[serde(default)]
    pub interval_history: PatchValue<String>,
    /// No interval events.
    #[serde(default)]
    pub no_interval_events: PatchValue<String>,
    /// Overnight events.
    #[serde(default)]
    pub overnight_events: PatchValue<String>,
    /// Patient reported symptoms.
    #[serde(default)]
    pub patient_reported_symptoms: PatchValue<String>,
    /// Nursing concerns.
    #[serde(default)]
    pub nursing_concerns: PatchValue<String>,
    /// Pain score.
    #[serde(default)]
    pub pain_score: PatchNullable<i32>,
    /// Sleep quality.
    #[serde(default)]
    pub sleep_quality: PatchValue<String>,
    /// Oral intake.
    #[serde(default)]
    pub oral_intake: PatchValue<String>,
    /// Bowels last opened.
    #[serde(default)]
    pub bowels_last_opened: PatchNullable<Date>,
    /// Mobility status.
    #[serde(default)]
    pub mobility_status: PatchValue<String>,
    /// Observed at.
    #[serde(default)]
    pub observed_at: PatchNullable<DateTimeWithTimeZone>,
    /// Respiratory rate.
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    /// Oxygen saturation.
    #[serde(default)]
    pub oxygen_saturation: PatchNullable<i32>,
    /// `SpO2` scale.
    #[serde(default)]
    pub spo2_scale: PatchValue<String>,
    /// Oxygen delivery.
    #[serde(default)]
    pub oxygen_delivery: PatchValue<String>,
    /// Oxygen flow litres per minute.
    #[serde(default)]
    pub oxygen_flow_litres_per_minute: PatchNullable<Decimal>,
    /// Systolic blood pressure.
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    /// Diastolic blood pressure.
    #[serde(default)]
    pub diastolic_blood_pressure: PatchNullable<i32>,
    /// Pulse rate.
    #[serde(default)]
    pub pulse_rate: PatchNullable<i32>,
    /// Acvpu.
    #[serde(default)]
    pub acvpu: PatchValue<String>,
    /// Temperature celsius.
    #[serde(default)]
    pub temperature_celsius: PatchNullable<Decimal>,
    /// News2 total.
    #[serde(default)]
    pub news2_total: PatchNullable<i32>,
    /// News2 derived total.
    #[serde(default)]
    pub news2_derived_total: PatchNullable<i32>,
    /// News2 trend.
    #[serde(default)]
    pub news2_trend: PatchValue<String>,
    /// News2 applicable.
    #[serde(default)]
    pub news2_applicable: PatchValue<String>,
    /// News2 not applicable reason.
    #[serde(default)]
    pub news2_not_applicable_reason: PatchValue<String>,
    /// Examination general.
    #[serde(default)]
    pub examination_general: PatchValue<String>,
    /// Examination cardiovascular.
    #[serde(default)]
    pub examination_cardiovascular: PatchValue<String>,
    /// Examination respiratory.
    #[serde(default)]
    pub examination_respiratory: PatchValue<String>,
    /// Examination abdominal.
    #[serde(default)]
    pub examination_abdominal: PatchValue<String>,
    /// Examination neurological.
    #[serde(default)]
    pub examination_neurological: PatchValue<String>,
    /// Examination musculoskeletal.
    #[serde(default)]
    pub examination_musculoskeletal: PatchValue<String>,
    /// Examination skin and wounds.
    #[serde(default)]
    pub examination_skin_and_wounds: PatchValue<String>,
    /// Examination lines and drains.
    #[serde(default)]
    pub examination_lines_and_drains: PatchValue<String>,
    /// Examination other.
    #[serde(default)]
    pub examination_other: PatchValue<String>,
    /// No investigations reviewed.
    #[serde(default)]
    pub no_investigations_reviewed: PatchValue<String>,
    /// No medication changes.
    #[serde(default)]
    pub no_medication_changes: PatchValue<String>,
    /// Allergy checked.
    #[serde(default)]
    pub allergy_checked: PatchValue<String>,
    /// Medicines reconciliation status.
    #[serde(default)]
    pub medicines_reconciliation_status: PatchValue<String>,
    /// Antimicrobial review status.
    #[serde(default)]
    pub antimicrobial_review_status: PatchValue<String>,
    /// Antimicrobial review at.
    #[serde(default)]
    pub antimicrobial_review_at: PatchNullable<DateTimeWithTimeZone>,
    /// Vte status.
    #[serde(default)]
    pub vte_status: PatchValue<String>,
    /// Vte prophylaxis.
    #[serde(default)]
    pub vte_prophylaxis: PatchValue<String>,
    /// Vte assessed at.
    #[serde(default)]
    pub vte_assessed_at: PatchNullable<DateTimeWithTimeZone>,
    /// Vte notes.
    #[serde(default)]
    pub vte_notes: PatchValue<String>,
    /// Falls risk.
    #[serde(default)]
    pub falls_risk: PatchValue<String>,
    /// Falls interventions.
    #[serde(default)]
    pub falls_interventions: PatchValue<String>,
    /// Pressure ulcer risk.
    #[serde(default)]
    pub pressure_ulcer_risk: PatchValue<String>,
    /// Skin integrity.
    #[serde(default)]
    pub skin_integrity: PatchValue<String>,
    /// Pressure ulcer grade.
    #[serde(default)]
    pub pressure_ulcer_grade: PatchValue<String>,
    /// Pressure ulcer sites.
    #[serde(default)]
    pub pressure_ulcer_sites: PatchValue<String>,
    /// Delirium screen.
    #[serde(default)]
    pub delirium_screen: PatchValue<String>,
    /// Delirium 4at score.
    #[serde(default)]
    pub delirium_4at_score: PatchNullable<i32>,
    /// Delirium notes.
    #[serde(default)]
    pub delirium_notes: PatchValue<String>,
    /// Nutrition screen.
    #[serde(default)]
    pub nutrition_screen: PatchValue<String>,
    /// Must score.
    #[serde(default)]
    pub must_score: PatchNullable<i32>,
    /// Nutrition plan.
    #[serde(default)]
    pub nutrition_plan: PatchValue<String>,
    /// Infection status.
    #[serde(default)]
    pub infection_status: PatchValue<String>,
    /// Isolation status.
    #[serde(default)]
    pub isolation_status: PatchValue<String>,
    /// Organism.
    #[serde(default)]
    pub organism: PatchValue<String>,
    /// Infection precautions.
    #[serde(default)]
    pub infection_precautions: PatchValue<String>,
    /// Safeguarding concern.
    #[serde(default)]
    pub safeguarding_concern: PatchValue<String>,
    /// Safeguarding notes.
    #[serde(default)]
    pub safeguarding_notes: PatchValue<String>,
    /// Safeguarding referral made.
    #[serde(default)]
    pub safeguarding_referral_made: PatchValue<String>,
    /// Clinical impression.
    #[serde(default)]
    pub clinical_impression: PatchValue<String>,
    /// Differential diagnosis.
    #[serde(default)]
    pub differential_diagnosis: PatchValue<String>,
    /// Response to treatment.
    #[serde(default)]
    pub response_to_treatment: PatchValue<String>,
    /// New oxygen requirement.
    #[serde(default)]
    pub new_oxygen_requirement: PatchValue<String>,
    /// New confusion.
    #[serde(default)]
    pub new_confusion: PatchValue<String>,
    /// Sepsis screen.
    #[serde(default)]
    pub sepsis_screen: PatchValue<String>,
    /// Arrest call.
    #[serde(default)]
    pub arrest_call: PatchValue<String>,
    /// Critical care referral.
    #[serde(default)]
    pub critical_care_referral: PatchValue<String>,
    /// New organ support.
    #[serde(default)]
    pub new_organ_support: PatchValue<String>,
    /// Plan.
    #[serde(default)]
    pub plan: PatchValue<String>,
    /// Escalation status.
    #[serde(default)]
    pub escalation_status: PatchValue<String>,
    /// Escalation action.
    #[serde(default)]
    pub escalation_action: PatchValue<String>,
    /// Ceiling of care.
    #[serde(default)]
    pub ceiling_of_care: PatchValue<String>,
    /// Respect status.
    #[serde(default)]
    pub respect_status: PatchValue<String>,
    /// DNACPR status.
    #[serde(default)]
    pub dnacpr_status: PatchValue<String>,
    /// Senior review needed.
    #[serde(default)]
    pub senior_review_needed: PatchValue<String>,
    /// Senior review by.
    #[serde(default)]
    pub senior_review_by: PatchValue<String>,
    /// Senior review at.
    #[serde(default)]
    pub senior_review_at: PatchNullable<DateTimeWithTimeZone>,
    /// Estimated discharge date.
    #[serde(default)]
    pub estimated_discharge_date: PatchNullable<Date>,
    /// Discharge planning notes.
    #[serde(default)]
    pub discharge_planning_notes: PatchValue<String>,
    /// Family communication.
    #[serde(default)]
    pub family_communication: PatchValue<String>,
    /// Patient communication.
    #[serde(default)]
    pub patient_communication: PatchValue<String>,
    /// Team handover.
    #[serde(default)]
    pub team_handover: PatchValue<String>,
    /// Consent status.
    #[serde(default)]
    pub consent_status: PatchValue<String>,
    /// Capacity assessed.
    #[serde(default)]
    pub capacity_assessed: PatchValue<String>,
    /// Capacity notes.
    #[serde(default)]
    pub capacity_notes: PatchValue<String>,
    /// Author override acuity.
    #[serde(default)]
    pub author_override_acuity: PatchValue<String>,
    /// Author override reason.
    #[serde(default)]
    pub author_override_reason: PatchValue<String>,
    /// Attestation text.
    #[serde(default)]
    pub attestation_text: PatchValue<String>,
    /// Electronic signature.
    #[serde(default)]
    pub electronic_signature: PatchValue<String>,
    /// Signed at.
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    /// Patient ID.
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    /// Author ID.
    #[serde(default)]
    pub author_id: PatchValue<Uuid>,
    /// Responsible consultant ID.
    #[serde(default)]
    pub responsible_consultant_id: PatchNullable<Uuid>,
}

impl PatchParams {
    #[allow(clippy::too_many_lines)] // one line per column
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            note_type: self.note_type.apply(current.note_type),
            hospital_name: self.hospital_name.apply(current.hospital_name),
            ward_name: self.ward_name.apply(current.ward_name),
            bed_number: self.bed_number.apply(current.bed_number),
            note_at: self.note_at.apply(current.note_at),
            author_name: self.author_name.apply(current.author_name),
            author_grade: self.author_grade.apply(current.author_grade),
            author_registration_number: self.author_registration_number.apply(current.author_registration_number),
            parent_specialty: self.parent_specialty.apply(current.parent_specialty),
            responsible_consultant_name: self.responsible_consultant_name.apply(current.responsible_consultant_name),
            consult_question: self.consult_question.apply(current.consult_question),
            consult_requesting_team: self.consult_requesting_team.apply(current.consult_requesting_team),
            procedure_performed: self.procedure_performed.apply(current.procedure_performed),
            procedure_detail: self.procedure_detail.apply(current.procedure_detail),
            procedure_consent: self.procedure_consent.apply(current.procedure_consent),
            procedure_complications: self.procedure_complications.apply(current.procedure_complications),
            transfer_from_ward: self.transfer_from_ward.apply(current.transfer_from_ward),
            transfer_to_ward: self.transfer_to_ward.apply(current.transfer_to_ward),
            transfer_reason: self.transfer_reason.apply(current.transfer_reason),
            admission_at: self.admission_at.apply(current.admission_at),
            admitting_specialty: self.admitting_specialty.apply(current.admitting_specialty),
            admission_method: self.admission_method.apply(current.admission_method),
            admission_reason: self.admission_reason.apply(current.admission_reason),
            interval_history: self.interval_history.apply(current.interval_history),
            no_interval_events: self.no_interval_events.apply(current.no_interval_events),
            overnight_events: self.overnight_events.apply(current.overnight_events),
            patient_reported_symptoms: self.patient_reported_symptoms.apply(current.patient_reported_symptoms),
            nursing_concerns: self.nursing_concerns.apply(current.nursing_concerns),
            pain_score: self.pain_score.apply(current.pain_score),
            sleep_quality: self.sleep_quality.apply(current.sleep_quality),
            oral_intake: self.oral_intake.apply(current.oral_intake),
            bowels_last_opened: self.bowels_last_opened.apply(current.bowels_last_opened),
            mobility_status: self.mobility_status.apply(current.mobility_status),
            observed_at: self.observed_at.apply(current.observed_at),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            oxygen_saturation: self.oxygen_saturation.apply(current.oxygen_saturation),
            spo2_scale: self.spo2_scale.apply(current.spo2_scale),
            oxygen_delivery: self.oxygen_delivery.apply(current.oxygen_delivery),
            oxygen_flow_litres_per_minute: self.oxygen_flow_litres_per_minute.apply(current.oxygen_flow_litres_per_minute),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            diastolic_blood_pressure: self.diastolic_blood_pressure.apply(current.diastolic_blood_pressure),
            pulse_rate: self.pulse_rate.apply(current.pulse_rate),
            acvpu: self.acvpu.apply(current.acvpu),
            temperature_celsius: self.temperature_celsius.apply(current.temperature_celsius),
            news2_total: self.news2_total.apply(current.news2_total),
            news2_derived_total: self.news2_derived_total.apply(current.news2_derived_total),
            news2_trend: self.news2_trend.apply(current.news2_trend),
            news2_applicable: self.news2_applicable.apply(current.news2_applicable),
            news2_not_applicable_reason: self.news2_not_applicable_reason.apply(current.news2_not_applicable_reason),
            examination_general: self.examination_general.apply(current.examination_general),
            examination_cardiovascular: self.examination_cardiovascular.apply(current.examination_cardiovascular),
            examination_respiratory: self.examination_respiratory.apply(current.examination_respiratory),
            examination_abdominal: self.examination_abdominal.apply(current.examination_abdominal),
            examination_neurological: self.examination_neurological.apply(current.examination_neurological),
            examination_musculoskeletal: self.examination_musculoskeletal.apply(current.examination_musculoskeletal),
            examination_skin_and_wounds: self.examination_skin_and_wounds.apply(current.examination_skin_and_wounds),
            examination_lines_and_drains: self.examination_lines_and_drains.apply(current.examination_lines_and_drains),
            examination_other: self.examination_other.apply(current.examination_other),
            no_investigations_reviewed: self.no_investigations_reviewed.apply(current.no_investigations_reviewed),
            no_medication_changes: self.no_medication_changes.apply(current.no_medication_changes),
            allergy_checked: self.allergy_checked.apply(current.allergy_checked),
            medicines_reconciliation_status: self.medicines_reconciliation_status.apply(current.medicines_reconciliation_status),
            antimicrobial_review_status: self.antimicrobial_review_status.apply(current.antimicrobial_review_status),
            antimicrobial_review_at: self.antimicrobial_review_at.apply(current.antimicrobial_review_at),
            vte_status: self.vte_status.apply(current.vte_status),
            vte_prophylaxis: self.vte_prophylaxis.apply(current.vte_prophylaxis),
            vte_assessed_at: self.vte_assessed_at.apply(current.vte_assessed_at),
            vte_notes: self.vte_notes.apply(current.vte_notes),
            falls_risk: self.falls_risk.apply(current.falls_risk),
            falls_interventions: self.falls_interventions.apply(current.falls_interventions),
            pressure_ulcer_risk: self.pressure_ulcer_risk.apply(current.pressure_ulcer_risk),
            skin_integrity: self.skin_integrity.apply(current.skin_integrity),
            pressure_ulcer_grade: self.pressure_ulcer_grade.apply(current.pressure_ulcer_grade),
            pressure_ulcer_sites: self.pressure_ulcer_sites.apply(current.pressure_ulcer_sites),
            delirium_screen: self.delirium_screen.apply(current.delirium_screen),
            delirium_4at_score: self.delirium_4at_score.apply(current.delirium_4at_score),
            delirium_notes: self.delirium_notes.apply(current.delirium_notes),
            nutrition_screen: self.nutrition_screen.apply(current.nutrition_screen),
            must_score: self.must_score.apply(current.must_score),
            nutrition_plan: self.nutrition_plan.apply(current.nutrition_plan),
            infection_status: self.infection_status.apply(current.infection_status),
            isolation_status: self.isolation_status.apply(current.isolation_status),
            organism: self.organism.apply(current.organism),
            infection_precautions: self.infection_precautions.apply(current.infection_precautions),
            safeguarding_concern: self.safeguarding_concern.apply(current.safeguarding_concern),
            safeguarding_notes: self.safeguarding_notes.apply(current.safeguarding_notes),
            safeguarding_referral_made: self.safeguarding_referral_made.apply(current.safeguarding_referral_made),
            clinical_impression: self.clinical_impression.apply(current.clinical_impression),
            differential_diagnosis: self.differential_diagnosis.apply(current.differential_diagnosis),
            response_to_treatment: self.response_to_treatment.apply(current.response_to_treatment),
            new_oxygen_requirement: self.new_oxygen_requirement.apply(current.new_oxygen_requirement),
            new_confusion: self.new_confusion.apply(current.new_confusion),
            sepsis_screen: self.sepsis_screen.apply(current.sepsis_screen),
            arrest_call: self.arrest_call.apply(current.arrest_call),
            critical_care_referral: self.critical_care_referral.apply(current.critical_care_referral),
            new_organ_support: self.new_organ_support.apply(current.new_organ_support),
            plan: self.plan.apply(current.plan),
            escalation_status: self.escalation_status.apply(current.escalation_status),
            escalation_action: self.escalation_action.apply(current.escalation_action),
            ceiling_of_care: self.ceiling_of_care.apply(current.ceiling_of_care),
            respect_status: self.respect_status.apply(current.respect_status),
            dnacpr_status: self.dnacpr_status.apply(current.dnacpr_status),
            senior_review_needed: self.senior_review_needed.apply(current.senior_review_needed),
            senior_review_by: self.senior_review_by.apply(current.senior_review_by),
            senior_review_at: self.senior_review_at.apply(current.senior_review_at),
            estimated_discharge_date: self.estimated_discharge_date.apply(current.estimated_discharge_date),
            discharge_planning_notes: self.discharge_planning_notes.apply(current.discharge_planning_notes),
            family_communication: self.family_communication.apply(current.family_communication),
            patient_communication: self.patient_communication.apply(current.patient_communication),
            team_handover: self.team_handover.apply(current.team_handover),
            consent_status: self.consent_status.apply(current.consent_status),
            capacity_assessed: self.capacity_assessed.apply(current.capacity_assessed),
            capacity_notes: self.capacity_notes.apply(current.capacity_notes),
            author_override_acuity: self.author_override_acuity.apply(current.author_override_acuity),
            author_override_reason: self.author_override_reason.apply(current.author_override_reason),
            attestation_text: self.attestation_text.apply(current.attestation_text),
            electronic_signature: self.electronic_signature.apply(current.electronic_signature),
            signed_at: self.signed_at.apply(current.signed_at),
            patient_id: self.patient_id.apply(current.patient_id),
            author_id: self.author_id.apply(current.author_id),
            responsible_consultant_id: self.responsible_consultant_id.apply(current.responsible_consultant_id),
        }
    }
}

/// Merge patch.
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

/// Update the inpatient clinical note record identified by `id`.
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

/// Remove the inpatient clinical note record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single inpatient clinical note record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// The body returned by both grading endpoints: the persisted grade row and,
/// on a fresh grading, the full engine result including the rule and flag
/// audit trail.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GradeResponse {
    /// The persisted `inpatient_clinical_note_grade` row.
    pub grade: crate::models::inpatient_clinical_note_grades::Model,
    /// The engine output, present when the grade was just computed.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub result: Option<crate::engine::NoteGrade>,
}

/// Grade the note identified by `id` and persist the result.
///
/// Runs the documentation-completeness and clinical-acuity engines over the
/// stored note and its children, writing one grade row plus its rule and flag
/// children. Append-only: each call records a new grading rather than replacing
/// the last.
#[debug_handler]
pub async fn grade(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    let (grade, result) = crate::grading::grade_and_persist(&db(&ctx), id).await?;
    format::json(GradeResponse {
        grade,
        result: Some(result),
    })
}

/// Fetch the most recent persisted grade for the note identified by `id`.
///
/// Returns 404 when the note has never been graded; `POST` to the same path to
/// grade it.
#[debug_handler]
pub async fn get_grade(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    let grade = crate::grading::latest_grade(&db(&ctx), id).await?;
    format::json(GradeResponse {
        grade,
        result: None,
    })
}

/// Build the routes for the inpatient clinical notes resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/inpatient-clinical-note/inpatient_clinical_notes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
        .add("{id}/grade", post(grade))
        .add("{id}/grade", get(get_grade))
}
