#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_information_form_for_air_travels::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub status: String,
    #[validate(length(max = TEXT_MAX))]
    pub submitter_name: String,
    pub submitter_role: String,
    #[validate(length(max = TEXT_MAX))]
    pub submitter_email: String,
    #[validate(length(max = TEXT_MAX))]
    pub submitter_phone: String,
    #[validate(length(max = TEXT_MAX))]
    pub submitter_organisation: String,
    pub airline_booking_reference: String,
    pub airline_iata_code: String,
    #[validate(length(max = TEXT_MAX))]
    pub airline_name: String,
    pub outbound_flight_number: String,
    #[validate(custom(function = "plausible_date"))]
    pub outbound_date: Option<Date>,
    pub outbound_origin_iata: String,
    pub outbound_destination_iata: String,
    pub return_flight_number: String,
    #[validate(custom(function = "plausible_date"))]
    pub return_date: Option<Date>,
    pub cabin_class: String,
    pub sector_duration_minutes: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub transit_airports_iata: String,
    #[validate(length(max = TEXT_MAX))]
    pub special_assistance_codes: String,
    pub reason_equipment: String,
    pub reason_recent_acute_event: String,
    pub reason_unstable_condition: String,
    pub reason_communicable_disease: String,
    pub reason_pregnancy: String,
    pub reason_mobility_escort: String,
    pub reason_psychiatric: String,
    #[validate(length(max = TEXT_MAX))]
    pub primary_diagnosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub icd10_codes: String,
    #[validate(custom(function = "plausible_date"))]
    pub diagnosis_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub current_treatment: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_admission_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub last_discharge_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub last_specialist_review_date: Option<Date>,
    pub resting_systolic_bp: Option<i32>,
    pub resting_diastolic_bp: Option<i32>,
    pub resting_heart_rate: Option<i32>,
    pub nyha_class: String,
    #[validate(custom(function = "plausible_date"))]
    pub recent_mi_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub recent_stent_date: Option<Date>,
    pub on_anticoagulant: String,
    pub pacemaker_or_icd: String,
    pub exercise_tolerance_metres: Option<i32>,
    pub unstable_angina: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub resting_spo2_percent: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub predicted_inflight_spo2_percent: Option<f64>,
    pub hypoxic_challenge_result: String,
    #[validate(custom(function = "plausible_date"))]
    pub recent_pneumothorax_date: Option<Date>,
    pub asthma_severity: String,
    pub copd_severity: String,
    pub cpap_or_bipap_use: String,
    #[validate(custom(function = "plausible_date"))]
    pub recent_pulmonary_embolism_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub last_surgery_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub last_surgery_site: String,
    pub cabin_gas_risk: String,
    pub recent_fracture_cast: String,
    #[validate(custom(function = "plausible_date"))]
    pub recent_dvt_date: Option<Date>,
    pub scuba_diving_within_24h: String,
    #[validate(custom(function = "plausible_date"))]
    pub recent_stroke_date: Option<Date>,
    pub is_pregnant: String,
    pub gestation_weeks: Option<i32>,
    pub pregnancy_type: String,
    #[validate(length(max = TEXT_MAX))]
    pub pregnancy_complications: String,
    #[validate(custom(function = "plausible_date"))]
    pub expected_delivery_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub obstetrician_contact: String,
    pub communicable_disease_status: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_symptom_date: Option<Date>,
    pub isolation_required: String,
    #[validate(length(max = TEXT_MAX))]
    pub vaccination_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_antimicrobials: String,
    pub requires_supplemental_oxygen: String,
    #[validate(range(min = -99.9, max = 99.9))]
    pub oxygen_flow_rate_lpm: Option<f64>,
    pub oxygen_duration: String,
    pub requires_poc: String,
    #[validate(length(max = TEXT_MAX))]
    pub poc_make_model: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub poc_battery_hours: Option<f64>,
    pub requires_stretcher: String,
    pub requires_incubator: String,
    pub requires_iv_pump: String,
    pub requires_medical_escort: String,
    pub requires_extra_seat: String,
    pub requires_accessible_lavatory: String,
    pub wheelchair_type: String,
    pub accompanying_carer: String,
    #[validate(length(max = TEXT_MAX))]
    pub regular_medications: String,
    #[validate(length(max = TEXT_MAX))]
    pub controlled_drugs: String,
    pub dangerous_goods_battery_declaration: String,
    pub sharps_in_cabin: String,
    pub refrigerated_medication: String,
    pub customs_documentation_available: String,
    pub haemoglobin_g_per_l: Option<i32>,
    pub physician_declaration: String,
    #[validate(length(max = TEXT_MAX))]
    pub physician_signature_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub physician_signature_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub valid_until_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_information_form_for_air_travels (patient_id, \
            clinician_id, status, submitter_name, submitter_role, submitter_email, \
            submitter_phone, submitter_organisation, airline_booking_reference, \
            airline_iata_code, airline_name, outbound_flight_number, outbound_date, \
            outbound_origin_iata, outbound_destination_iata, return_flight_number, \
            return_date, cabin_class, sector_duration_minutes, transit_airports_iata, \
            special_assistance_codes, reason_equipment, reason_recent_acute_event, \
            reason_unstable_condition, reason_communicable_disease, reason_pregnancy, \
            reason_mobility_escort, reason_psychiatric, primary_diagnosis, icd10_codes, \
            diagnosis_date, current_treatment, last_admission_date, last_discharge_date, \
            last_specialist_review_date, resting_systolic_bp, resting_diastolic_bp, \
            resting_heart_rate, nyha_class, recent_mi_date, recent_stent_date, \
            on_anticoagulant, pacemaker_or_icd, exercise_tolerance_metres, \
            unstable_angina, resting_spo2_percent, predicted_inflight_spo2_percent, \
            hypoxic_challenge_result, recent_pneumothorax_date, asthma_severity, \
            copd_severity, cpap_or_bipap_use, recent_pulmonary_embolism_date, \
            last_surgery_date, last_surgery_site, cabin_gas_risk, recent_fracture_cast, \
            recent_dvt_date, scuba_diving_within_24h, recent_stroke_date, is_pregnant, \
            gestation_weeks, pregnancy_type, pregnancy_complications, \
            expected_delivery_date, obstetrician_contact, communicable_disease_status, \
            last_symptom_date, isolation_required, vaccination_status, \
            current_antimicrobials, requires_supplemental_oxygen, oxygen_flow_rate_lpm, \
            oxygen_duration, requires_poc, poc_make_model, poc_battery_hours, \
            requires_stretcher, requires_incubator, requires_iv_pump, \
            requires_medical_escort, requires_extra_seat, requires_accessible_lavatory, \
            wheelchair_type, accompanying_carer, regular_medications, controlled_drugs, \
            dangerous_goods_battery_declaration, sharps_in_cabin, \
            refrigerated_medication, customs_documentation_available, \
            haemoglobin_g_per_l, physician_declaration, physician_signature_name, \
            physician_signature_date, valid_until_date, additional_notes) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, \
            $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, \
            $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, \
            $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, \
            $64, $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, \
            $79, $80, $81, $82, $83, $84, $85, $86, $87, $88, $89, $90, $91, $92, $93, \
            $94, $95, $96, $97) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.submitter_name)
        .bind(&self.submitter_role)
        .bind(&self.submitter_email)
        .bind(&self.submitter_phone)
        .bind(&self.submitter_organisation)
        .bind(&self.airline_booking_reference)
        .bind(&self.airline_iata_code)
        .bind(&self.airline_name)
        .bind(&self.outbound_flight_number)
        .bind(self.outbound_date)
        .bind(&self.outbound_origin_iata)
        .bind(&self.outbound_destination_iata)
        .bind(&self.return_flight_number)
        .bind(self.return_date)
        .bind(&self.cabin_class)
        .bind(self.sector_duration_minutes)
        .bind(&self.transit_airports_iata)
        .bind(&self.special_assistance_codes)
        .bind(&self.reason_equipment)
        .bind(&self.reason_recent_acute_event)
        .bind(&self.reason_unstable_condition)
        .bind(&self.reason_communicable_disease)
        .bind(&self.reason_pregnancy)
        .bind(&self.reason_mobility_escort)
        .bind(&self.reason_psychiatric)
        .bind(&self.primary_diagnosis)
        .bind(&self.icd10_codes)
        .bind(self.diagnosis_date)
        .bind(&self.current_treatment)
        .bind(self.last_admission_date)
        .bind(self.last_discharge_date)
        .bind(self.last_specialist_review_date)
        .bind(self.resting_systolic_bp)
        .bind(self.resting_diastolic_bp)
        .bind(self.resting_heart_rate)
        .bind(&self.nyha_class)
        .bind(self.recent_mi_date)
        .bind(self.recent_stent_date)
        .bind(&self.on_anticoagulant)
        .bind(&self.pacemaker_or_icd)
        .bind(self.exercise_tolerance_metres)
        .bind(&self.unstable_angina)
        .bind(self.resting_spo2_percent)
        .bind(self.predicted_inflight_spo2_percent)
        .bind(&self.hypoxic_challenge_result)
        .bind(self.recent_pneumothorax_date)
        .bind(&self.asthma_severity)
        .bind(&self.copd_severity)
        .bind(&self.cpap_or_bipap_use)
        .bind(self.recent_pulmonary_embolism_date)
        .bind(self.last_surgery_date)
        .bind(&self.last_surgery_site)
        .bind(&self.cabin_gas_risk)
        .bind(&self.recent_fracture_cast)
        .bind(self.recent_dvt_date)
        .bind(&self.scuba_diving_within_24h)
        .bind(self.recent_stroke_date)
        .bind(&self.is_pregnant)
        .bind(self.gestation_weeks)
        .bind(&self.pregnancy_type)
        .bind(&self.pregnancy_complications)
        .bind(self.expected_delivery_date)
        .bind(&self.obstetrician_contact)
        .bind(&self.communicable_disease_status)
        .bind(self.last_symptom_date)
        .bind(&self.isolation_required)
        .bind(&self.vaccination_status)
        .bind(&self.current_antimicrobials)
        .bind(&self.requires_supplemental_oxygen)
        .bind(self.oxygen_flow_rate_lpm)
        .bind(&self.oxygen_duration)
        .bind(&self.requires_poc)
        .bind(&self.poc_make_model)
        .bind(self.poc_battery_hours)
        .bind(&self.requires_stretcher)
        .bind(&self.requires_incubator)
        .bind(&self.requires_iv_pump)
        .bind(&self.requires_medical_escort)
        .bind(&self.requires_extra_seat)
        .bind(&self.requires_accessible_lavatory)
        .bind(&self.wheelchair_type)
        .bind(&self.accompanying_carer)
        .bind(&self.regular_medications)
        .bind(&self.controlled_drugs)
        .bind(&self.dangerous_goods_battery_declaration)
        .bind(&self.sharps_in_cabin)
        .bind(&self.refrigerated_medication)
        .bind(&self.customs_documentation_available)
        .bind(self.haemoglobin_g_per_l)
        .bind(&self.physician_declaration)
        .bind(&self.physician_signature_name)
        .bind(self.physician_signature_date)
        .bind(self.valid_until_date)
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
            "UPDATE medical_information_form_for_air_travels SET patient_id = $2, \
            clinician_id = $3, status = $4, submitter_name = $5, submitter_role = $6, \
            submitter_email = $7, submitter_phone = $8, submitter_organisation = $9, \
            airline_booking_reference = $10, airline_iata_code = $11, airline_name = \
            $12, outbound_flight_number = $13, outbound_date = $14, outbound_origin_iata \
            = $15, outbound_destination_iata = $16, return_flight_number = $17, \
            return_date = $18, cabin_class = $19, sector_duration_minutes = $20, \
            transit_airports_iata = $21, special_assistance_codes = $22, \
            reason_equipment = $23, reason_recent_acute_event = $24, \
            reason_unstable_condition = $25, reason_communicable_disease = $26, \
            reason_pregnancy = $27, reason_mobility_escort = $28, reason_psychiatric = \
            $29, primary_diagnosis = $30, icd10_codes = $31, diagnosis_date = $32, \
            current_treatment = $33, last_admission_date = $34, last_discharge_date = \
            $35, last_specialist_review_date = $36, resting_systolic_bp = $37, \
            resting_diastolic_bp = $38, resting_heart_rate = $39, nyha_class = $40, \
            recent_mi_date = $41, recent_stent_date = $42, on_anticoagulant = $43, \
            pacemaker_or_icd = $44, exercise_tolerance_metres = $45, unstable_angina = \
            $46, resting_spo2_percent = $47, predicted_inflight_spo2_percent = $48, \
            hypoxic_challenge_result = $49, recent_pneumothorax_date = $50, \
            asthma_severity = $51, copd_severity = $52, cpap_or_bipap_use = $53, \
            recent_pulmonary_embolism_date = $54, last_surgery_date = $55, \
            last_surgery_site = $56, cabin_gas_risk = $57, recent_fracture_cast = $58, \
            recent_dvt_date = $59, scuba_diving_within_24h = $60, recent_stroke_date = \
            $61, is_pregnant = $62, gestation_weeks = $63, pregnancy_type = $64, \
            pregnancy_complications = $65, expected_delivery_date = $66, \
            obstetrician_contact = $67, communicable_disease_status = $68, \
            last_symptom_date = $69, isolation_required = $70, vaccination_status = $71, \
            current_antimicrobials = $72, requires_supplemental_oxygen = $73, \
            oxygen_flow_rate_lpm = $74, oxygen_duration = $75, requires_poc = $76, \
            poc_make_model = $77, poc_battery_hours = $78, requires_stretcher = $79, \
            requires_incubator = $80, requires_iv_pump = $81, requires_medical_escort = \
            $82, requires_extra_seat = $83, requires_accessible_lavatory = $84, \
            wheelchair_type = $85, accompanying_carer = $86, regular_medications = $87, \
            controlled_drugs = $88, dangerous_goods_battery_declaration = $89, \
            sharps_in_cabin = $90, refrigerated_medication = $91, \
            customs_documentation_available = $92, haemoglobin_g_per_l = $93, \
            physician_declaration = $94, physician_signature_name = $95, \
            physician_signature_date = $96, valid_until_date = $97, additional_notes = \
            $98, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($99::timestamptz IS NULL OR updated_at = $99) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.submitter_name)
        .bind(&self.submitter_role)
        .bind(&self.submitter_email)
        .bind(&self.submitter_phone)
        .bind(&self.submitter_organisation)
        .bind(&self.airline_booking_reference)
        .bind(&self.airline_iata_code)
        .bind(&self.airline_name)
        .bind(&self.outbound_flight_number)
        .bind(self.outbound_date)
        .bind(&self.outbound_origin_iata)
        .bind(&self.outbound_destination_iata)
        .bind(&self.return_flight_number)
        .bind(self.return_date)
        .bind(&self.cabin_class)
        .bind(self.sector_duration_minutes)
        .bind(&self.transit_airports_iata)
        .bind(&self.special_assistance_codes)
        .bind(&self.reason_equipment)
        .bind(&self.reason_recent_acute_event)
        .bind(&self.reason_unstable_condition)
        .bind(&self.reason_communicable_disease)
        .bind(&self.reason_pregnancy)
        .bind(&self.reason_mobility_escort)
        .bind(&self.reason_psychiatric)
        .bind(&self.primary_diagnosis)
        .bind(&self.icd10_codes)
        .bind(self.diagnosis_date)
        .bind(&self.current_treatment)
        .bind(self.last_admission_date)
        .bind(self.last_discharge_date)
        .bind(self.last_specialist_review_date)
        .bind(self.resting_systolic_bp)
        .bind(self.resting_diastolic_bp)
        .bind(self.resting_heart_rate)
        .bind(&self.nyha_class)
        .bind(self.recent_mi_date)
        .bind(self.recent_stent_date)
        .bind(&self.on_anticoagulant)
        .bind(&self.pacemaker_or_icd)
        .bind(self.exercise_tolerance_metres)
        .bind(&self.unstable_angina)
        .bind(self.resting_spo2_percent)
        .bind(self.predicted_inflight_spo2_percent)
        .bind(&self.hypoxic_challenge_result)
        .bind(self.recent_pneumothorax_date)
        .bind(&self.asthma_severity)
        .bind(&self.copd_severity)
        .bind(&self.cpap_or_bipap_use)
        .bind(self.recent_pulmonary_embolism_date)
        .bind(self.last_surgery_date)
        .bind(&self.last_surgery_site)
        .bind(&self.cabin_gas_risk)
        .bind(&self.recent_fracture_cast)
        .bind(self.recent_dvt_date)
        .bind(&self.scuba_diving_within_24h)
        .bind(self.recent_stroke_date)
        .bind(&self.is_pregnant)
        .bind(self.gestation_weeks)
        .bind(&self.pregnancy_type)
        .bind(&self.pregnancy_complications)
        .bind(self.expected_delivery_date)
        .bind(&self.obstetrician_contact)
        .bind(&self.communicable_disease_status)
        .bind(self.last_symptom_date)
        .bind(&self.isolation_required)
        .bind(&self.vaccination_status)
        .bind(&self.current_antimicrobials)
        .bind(&self.requires_supplemental_oxygen)
        .bind(self.oxygen_flow_rate_lpm)
        .bind(&self.oxygen_duration)
        .bind(&self.requires_poc)
        .bind(&self.poc_make_model)
        .bind(self.poc_battery_hours)
        .bind(&self.requires_stretcher)
        .bind(&self.requires_incubator)
        .bind(&self.requires_iv_pump)
        .bind(&self.requires_medical_escort)
        .bind(&self.requires_extra_seat)
        .bind(&self.requires_accessible_lavatory)
        .bind(&self.wheelchair_type)
        .bind(&self.accompanying_carer)
        .bind(&self.regular_medications)
        .bind(&self.controlled_drugs)
        .bind(&self.dangerous_goods_battery_declaration)
        .bind(&self.sharps_in_cabin)
        .bind(&self.refrigerated_medication)
        .bind(&self.customs_documentation_available)
        .bind(self.haemoglobin_g_per_l)
        .bind(&self.physician_declaration)
        .bind(&self.physician_signature_name)
        .bind(self.physician_signature_date)
        .bind(self.valid_until_date)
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
    pub clinician_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub submitter_name: PatchValue<String>,
    #[serde(default)]
    pub submitter_role: PatchValue<String>,
    #[serde(default)]
    pub submitter_email: PatchValue<String>,
    #[serde(default)]
    pub submitter_phone: PatchValue<String>,
    #[serde(default)]
    pub submitter_organisation: PatchValue<String>,
    #[serde(default)]
    pub airline_booking_reference: PatchValue<String>,
    #[serde(default)]
    pub airline_iata_code: PatchValue<String>,
    #[serde(default)]
    pub airline_name: PatchValue<String>,
    #[serde(default)]
    pub outbound_flight_number: PatchValue<String>,
    #[serde(default)]
    pub outbound_date: PatchNullable<Date>,
    #[serde(default)]
    pub outbound_origin_iata: PatchValue<String>,
    #[serde(default)]
    pub outbound_destination_iata: PatchValue<String>,
    #[serde(default)]
    pub return_flight_number: PatchValue<String>,
    #[serde(default)]
    pub return_date: PatchNullable<Date>,
    #[serde(default)]
    pub cabin_class: PatchValue<String>,
    #[serde(default)]
    pub sector_duration_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub transit_airports_iata: PatchValue<String>,
    #[serde(default)]
    pub special_assistance_codes: PatchValue<String>,
    #[serde(default)]
    pub reason_equipment: PatchValue<String>,
    #[serde(default)]
    pub reason_recent_acute_event: PatchValue<String>,
    #[serde(default)]
    pub reason_unstable_condition: PatchValue<String>,
    #[serde(default)]
    pub reason_communicable_disease: PatchValue<String>,
    #[serde(default)]
    pub reason_pregnancy: PatchValue<String>,
    #[serde(default)]
    pub reason_mobility_escort: PatchValue<String>,
    #[serde(default)]
    pub reason_psychiatric: PatchValue<String>,
    #[serde(default)]
    pub primary_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub icd10_codes: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_date: PatchNullable<Date>,
    #[serde(default)]
    pub current_treatment: PatchValue<String>,
    #[serde(default)]
    pub last_admission_date: PatchNullable<Date>,
    #[serde(default)]
    pub last_discharge_date: PatchNullable<Date>,
    #[serde(default)]
    pub last_specialist_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub resting_systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub resting_diastolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub resting_heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub nyha_class: PatchValue<String>,
    #[serde(default)]
    pub recent_mi_date: PatchNullable<Date>,
    #[serde(default)]
    pub recent_stent_date: PatchNullable<Date>,
    #[serde(default)]
    pub on_anticoagulant: PatchValue<String>,
    #[serde(default)]
    pub pacemaker_or_icd: PatchValue<String>,
    #[serde(default)]
    pub exercise_tolerance_metres: PatchNullable<i32>,
    #[serde(default)]
    pub unstable_angina: PatchValue<String>,
    #[serde(default)]
    pub resting_spo2_percent: PatchNullable<f64>,
    #[serde(default)]
    pub predicted_inflight_spo2_percent: PatchNullable<f64>,
    #[serde(default)]
    pub hypoxic_challenge_result: PatchValue<String>,
    #[serde(default)]
    pub recent_pneumothorax_date: PatchNullable<Date>,
    #[serde(default)]
    pub asthma_severity: PatchValue<String>,
    #[serde(default)]
    pub copd_severity: PatchValue<String>,
    #[serde(default)]
    pub cpap_or_bipap_use: PatchValue<String>,
    #[serde(default)]
    pub recent_pulmonary_embolism_date: PatchNullable<Date>,
    #[serde(default)]
    pub last_surgery_date: PatchNullable<Date>,
    #[serde(default)]
    pub last_surgery_site: PatchValue<String>,
    #[serde(default)]
    pub cabin_gas_risk: PatchValue<String>,
    #[serde(default)]
    pub recent_fracture_cast: PatchValue<String>,
    #[serde(default)]
    pub recent_dvt_date: PatchNullable<Date>,
    #[serde(default)]
    pub scuba_diving_within_24h: PatchValue<String>,
    #[serde(default)]
    pub recent_stroke_date: PatchNullable<Date>,
    #[serde(default)]
    pub is_pregnant: PatchValue<String>,
    #[serde(default)]
    pub gestation_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub pregnancy_type: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_complications: PatchValue<String>,
    #[serde(default)]
    pub expected_delivery_date: PatchNullable<Date>,
    #[serde(default)]
    pub obstetrician_contact: PatchValue<String>,
    #[serde(default)]
    pub communicable_disease_status: PatchValue<String>,
    #[serde(default)]
    pub last_symptom_date: PatchNullable<Date>,
    #[serde(default)]
    pub isolation_required: PatchValue<String>,
    #[serde(default)]
    pub vaccination_status: PatchValue<String>,
    #[serde(default)]
    pub current_antimicrobials: PatchValue<String>,
    #[serde(default)]
    pub requires_supplemental_oxygen: PatchValue<String>,
    #[serde(default)]
    pub oxygen_flow_rate_lpm: PatchNullable<f64>,
    #[serde(default)]
    pub oxygen_duration: PatchValue<String>,
    #[serde(default)]
    pub requires_poc: PatchValue<String>,
    #[serde(default)]
    pub poc_make_model: PatchValue<String>,
    #[serde(default)]
    pub poc_battery_hours: PatchNullable<f64>,
    #[serde(default)]
    pub requires_stretcher: PatchValue<String>,
    #[serde(default)]
    pub requires_incubator: PatchValue<String>,
    #[serde(default)]
    pub requires_iv_pump: PatchValue<String>,
    #[serde(default)]
    pub requires_medical_escort: PatchValue<String>,
    #[serde(default)]
    pub requires_extra_seat: PatchValue<String>,
    #[serde(default)]
    pub requires_accessible_lavatory: PatchValue<String>,
    #[serde(default)]
    pub wheelchair_type: PatchValue<String>,
    #[serde(default)]
    pub accompanying_carer: PatchValue<String>,
    #[serde(default)]
    pub regular_medications: PatchValue<String>,
    #[serde(default)]
    pub controlled_drugs: PatchValue<String>,
    #[serde(default)]
    pub dangerous_goods_battery_declaration: PatchValue<String>,
    #[serde(default)]
    pub sharps_in_cabin: PatchValue<String>,
    #[serde(default)]
    pub refrigerated_medication: PatchValue<String>,
    #[serde(default)]
    pub customs_documentation_available: PatchValue<String>,
    #[serde(default)]
    pub haemoglobin_g_per_l: PatchNullable<i32>,
    #[serde(default)]
    pub physician_declaration: PatchValue<String>,
    #[serde(default)]
    pub physician_signature_name: PatchValue<String>,
    #[serde(default)]
    pub physician_signature_date: PatchNullable<Date>,
    #[serde(default)]
    pub valid_until_date: PatchNullable<Date>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            submitter_name: self.submitter_name.apply(current.submitter_name),
            submitter_role: self.submitter_role.apply(current.submitter_role),
            submitter_email: self.submitter_email.apply(current.submitter_email),
            submitter_phone: self.submitter_phone.apply(current.submitter_phone),
            submitter_organisation: self.submitter_organisation.apply(current.submitter_organisation),
            airline_booking_reference: self.airline_booking_reference.apply(current.airline_booking_reference),
            airline_iata_code: self.airline_iata_code.apply(current.airline_iata_code),
            airline_name: self.airline_name.apply(current.airline_name),
            outbound_flight_number: self.outbound_flight_number.apply(current.outbound_flight_number),
            outbound_date: self.outbound_date.apply(current.outbound_date),
            outbound_origin_iata: self.outbound_origin_iata.apply(current.outbound_origin_iata),
            outbound_destination_iata: self.outbound_destination_iata.apply(current.outbound_destination_iata),
            return_flight_number: self.return_flight_number.apply(current.return_flight_number),
            return_date: self.return_date.apply(current.return_date),
            cabin_class: self.cabin_class.apply(current.cabin_class),
            sector_duration_minutes: self.sector_duration_minutes.apply(current.sector_duration_minutes),
            transit_airports_iata: self.transit_airports_iata.apply(current.transit_airports_iata),
            special_assistance_codes: self.special_assistance_codes.apply(current.special_assistance_codes),
            reason_equipment: self.reason_equipment.apply(current.reason_equipment),
            reason_recent_acute_event: self.reason_recent_acute_event.apply(current.reason_recent_acute_event),
            reason_unstable_condition: self.reason_unstable_condition.apply(current.reason_unstable_condition),
            reason_communicable_disease: self.reason_communicable_disease.apply(current.reason_communicable_disease),
            reason_pregnancy: self.reason_pregnancy.apply(current.reason_pregnancy),
            reason_mobility_escort: self.reason_mobility_escort.apply(current.reason_mobility_escort),
            reason_psychiatric: self.reason_psychiatric.apply(current.reason_psychiatric),
            primary_diagnosis: self.primary_diagnosis.apply(current.primary_diagnosis),
            icd10_codes: self.icd10_codes.apply(current.icd10_codes),
            diagnosis_date: self.diagnosis_date.apply(current.diagnosis_date),
            current_treatment: self.current_treatment.apply(current.current_treatment),
            last_admission_date: self.last_admission_date.apply(current.last_admission_date),
            last_discharge_date: self.last_discharge_date.apply(current.last_discharge_date),
            last_specialist_review_date: self.last_specialist_review_date.apply(current.last_specialist_review_date),
            resting_systolic_bp: self.resting_systolic_bp.apply(current.resting_systolic_bp),
            resting_diastolic_bp: self.resting_diastolic_bp.apply(current.resting_diastolic_bp),
            resting_heart_rate: self.resting_heart_rate.apply(current.resting_heart_rate),
            nyha_class: self.nyha_class.apply(current.nyha_class),
            recent_mi_date: self.recent_mi_date.apply(current.recent_mi_date),
            recent_stent_date: self.recent_stent_date.apply(current.recent_stent_date),
            on_anticoagulant: self.on_anticoagulant.apply(current.on_anticoagulant),
            pacemaker_or_icd: self.pacemaker_or_icd.apply(current.pacemaker_or_icd),
            exercise_tolerance_metres: self.exercise_tolerance_metres.apply(current.exercise_tolerance_metres),
            unstable_angina: self.unstable_angina.apply(current.unstable_angina),
            resting_spo2_percent: self.resting_spo2_percent.apply(current.resting_spo2_percent),
            predicted_inflight_spo2_percent: self.predicted_inflight_spo2_percent.apply(current.predicted_inflight_spo2_percent),
            hypoxic_challenge_result: self.hypoxic_challenge_result.apply(current.hypoxic_challenge_result),
            recent_pneumothorax_date: self.recent_pneumothorax_date.apply(current.recent_pneumothorax_date),
            asthma_severity: self.asthma_severity.apply(current.asthma_severity),
            copd_severity: self.copd_severity.apply(current.copd_severity),
            cpap_or_bipap_use: self.cpap_or_bipap_use.apply(current.cpap_or_bipap_use),
            recent_pulmonary_embolism_date: self.recent_pulmonary_embolism_date.apply(current.recent_pulmonary_embolism_date),
            last_surgery_date: self.last_surgery_date.apply(current.last_surgery_date),
            last_surgery_site: self.last_surgery_site.apply(current.last_surgery_site),
            cabin_gas_risk: self.cabin_gas_risk.apply(current.cabin_gas_risk),
            recent_fracture_cast: self.recent_fracture_cast.apply(current.recent_fracture_cast),
            recent_dvt_date: self.recent_dvt_date.apply(current.recent_dvt_date),
            scuba_diving_within_24h: self.scuba_diving_within_24h.apply(current.scuba_diving_within_24h),
            recent_stroke_date: self.recent_stroke_date.apply(current.recent_stroke_date),
            is_pregnant: self.is_pregnant.apply(current.is_pregnant),
            gestation_weeks: self.gestation_weeks.apply(current.gestation_weeks),
            pregnancy_type: self.pregnancy_type.apply(current.pregnancy_type),
            pregnancy_complications: self.pregnancy_complications.apply(current.pregnancy_complications),
            expected_delivery_date: self.expected_delivery_date.apply(current.expected_delivery_date),
            obstetrician_contact: self.obstetrician_contact.apply(current.obstetrician_contact),
            communicable_disease_status: self.communicable_disease_status.apply(current.communicable_disease_status),
            last_symptom_date: self.last_symptom_date.apply(current.last_symptom_date),
            isolation_required: self.isolation_required.apply(current.isolation_required),
            vaccination_status: self.vaccination_status.apply(current.vaccination_status),
            current_antimicrobials: self.current_antimicrobials.apply(current.current_antimicrobials),
            requires_supplemental_oxygen: self.requires_supplemental_oxygen.apply(current.requires_supplemental_oxygen),
            oxygen_flow_rate_lpm: self.oxygen_flow_rate_lpm.apply(current.oxygen_flow_rate_lpm),
            oxygen_duration: self.oxygen_duration.apply(current.oxygen_duration),
            requires_poc: self.requires_poc.apply(current.requires_poc),
            poc_make_model: self.poc_make_model.apply(current.poc_make_model),
            poc_battery_hours: self.poc_battery_hours.apply(current.poc_battery_hours),
            requires_stretcher: self.requires_stretcher.apply(current.requires_stretcher),
            requires_incubator: self.requires_incubator.apply(current.requires_incubator),
            requires_iv_pump: self.requires_iv_pump.apply(current.requires_iv_pump),
            requires_medical_escort: self.requires_medical_escort.apply(current.requires_medical_escort),
            requires_extra_seat: self.requires_extra_seat.apply(current.requires_extra_seat),
            requires_accessible_lavatory: self.requires_accessible_lavatory.apply(current.requires_accessible_lavatory),
            wheelchair_type: self.wheelchair_type.apply(current.wheelchair_type),
            accompanying_carer: self.accompanying_carer.apply(current.accompanying_carer),
            regular_medications: self.regular_medications.apply(current.regular_medications),
            controlled_drugs: self.controlled_drugs.apply(current.controlled_drugs),
            dangerous_goods_battery_declaration: self.dangerous_goods_battery_declaration.apply(current.dangerous_goods_battery_declaration),
            sharps_in_cabin: self.sharps_in_cabin.apply(current.sharps_in_cabin),
            refrigerated_medication: self.refrigerated_medication.apply(current.refrigerated_medication),
            customs_documentation_available: self.customs_documentation_available.apply(current.customs_documentation_available),
            haemoglobin_g_per_l: self.haemoglobin_g_per_l.apply(current.haemoglobin_g_per_l),
            physician_declaration: self.physician_declaration.apply(current.physician_declaration),
            physician_signature_name: self.physician_signature_name.apply(current.physician_signature_name),
            physician_signature_date: self.physician_signature_date.apply(current.physician_signature_date),
            valid_until_date: self.valid_until_date.apply(current.valid_until_date),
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
        .prefix("api/medical-information-form-for-air-travel/medical_information_form_for_air_travels/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
