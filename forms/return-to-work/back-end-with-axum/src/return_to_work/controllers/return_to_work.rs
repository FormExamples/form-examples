#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::return_to_works::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub employer_id: Option<Uuid>,
    pub status: String,
    pub statement_kind: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_time: Option<String>,
    #[validate(custom(function = "plausible_date"))]
    pub absence_first_day: Option<Date>,
    pub absence_total_calendar_days: Option<i32>,
    pub prior_med3_reference: String,
    pub prior_self_certification_reference: String,
    pub primary_diagnosis_text: String,
    pub primary_diagnosis_snomed: String,
    pub primary_diagnosis_icd10: String,
    #[validate(length(max = TEXT_MAX))]
    pub comorbid_conditions: String,
    pub mechanism: String,
    pub workplace_cause: String,
    pub riddor_reference: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_medications: String,
    #[validate(length(max = TEXT_MAX))]
    pub ongoing_therapy: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_consultation_date: Option<Date>,
    pub anticipated_recovery_trajectory: String,
    pub specialist_followup_required: String,
    pub mobility: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub manual_handling_capacity_kg: Option<f64>,
    pub cognition: String,
    pub mood: String,
    pub sleep: String,
    pub pain_score_0_10: Option<i32>,
    pub driving_capacity: String,
    pub standing_tolerance_minutes: Option<i32>,
    pub sitting_tolerance_minutes: Option<i32>,
    pub screen_tolerance_minutes: Option<i32>,
    pub adl_independence: String,
    pub fitness_statement_computed: String,
    pub fitness_statement_final: String,
    pub clinician_override: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_override_reason: String,
    pub clinician_confidence: String,
    #[validate(custom(function = "plausible_date"))]
    pub valid_from: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub valid_until: Option<Date>,
    pub validity_weeks: Option<i32>,
    pub reassessment_required: String,
    pub phased_return_applicable: String,
    pub phased_return_template: String,
    #[validate(custom(function = "plausible_date"))]
    pub phased_return_target_date: Option<Date>,
    pub phased_return_schedule_json: serde_json::Value,
    #[validate(length(max = TEXT_MAX))]
    pub phased_return_support_contact: String,
    pub workstation_review_required: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_adjustments_text: String,
    pub review_location: String,
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
    pub occupational_health_referral_made: String,
    pub dvla_notification_required: String,
    pub employer_oh_notified: String,
    pub return_to_work_meeting_scheduled: String,
    pub maternity_certificate_reference: String,
    #[validate(length(max = TEXT_MAX))]
    pub final_notes: String,
    #[validate(length(max = TEXT_MAX))]
    pub signature_svg: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO return_to_works (patient_id, clinician_id, employer_id, status, \
            statement_kind, assessment_date, assessment_time, absence_first_day, \
            absence_total_calendar_days, prior_med3_reference, \
            prior_self_certification_reference, primary_diagnosis_text, \
            primary_diagnosis_snomed, primary_diagnosis_icd10, comorbid_conditions, \
            mechanism, workplace_cause, riddor_reference, current_medications, \
            ongoing_therapy, last_consultation_date, anticipated_recovery_trajectory, \
            specialist_followup_required, mobility, manual_handling_capacity_kg, \
            cognition, mood, sleep, pain_score_0_10, driving_capacity, \
            standing_tolerance_minutes, sitting_tolerance_minutes, \
            screen_tolerance_minutes, adl_independence, fitness_statement_computed, \
            fitness_statement_final, clinician_override, clinician_override_reason, \
            clinician_confidence, valid_from, valid_until, validity_weeks, \
            reassessment_required, phased_return_applicable, phased_return_template, \
            phased_return_target_date, phased_return_schedule_json, \
            phased_return_support_contact, workstation_review_required, \
            additional_adjustments_text, review_location, review_date, \
            occupational_health_referral_made, dvla_notification_required, \
            employer_oh_notified, return_to_work_meeting_scheduled, \
            maternity_certificate_reference, final_notes, signature_svg, signed_at) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, \
            $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, \
            $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.employer_id)
        .bind(&self.status)
        .bind(&self.statement_kind)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(self.absence_first_day)
        .bind(self.absence_total_calendar_days)
        .bind(&self.prior_med3_reference)
        .bind(&self.prior_self_certification_reference)
        .bind(&self.primary_diagnosis_text)
        .bind(&self.primary_diagnosis_snomed)
        .bind(&self.primary_diagnosis_icd10)
        .bind(&self.comorbid_conditions)
        .bind(&self.mechanism)
        .bind(&self.workplace_cause)
        .bind(&self.riddor_reference)
        .bind(&self.current_medications)
        .bind(&self.ongoing_therapy)
        .bind(self.last_consultation_date)
        .bind(&self.anticipated_recovery_trajectory)
        .bind(&self.specialist_followup_required)
        .bind(&self.mobility)
        .bind(self.manual_handling_capacity_kg)
        .bind(&self.cognition)
        .bind(&self.mood)
        .bind(&self.sleep)
        .bind(self.pain_score_0_10)
        .bind(&self.driving_capacity)
        .bind(self.standing_tolerance_minutes)
        .bind(self.sitting_tolerance_minutes)
        .bind(self.screen_tolerance_minutes)
        .bind(&self.adl_independence)
        .bind(&self.fitness_statement_computed)
        .bind(&self.fitness_statement_final)
        .bind(&self.clinician_override)
        .bind(&self.clinician_override_reason)
        .bind(&self.clinician_confidence)
        .bind(self.valid_from)
        .bind(self.valid_until)
        .bind(self.validity_weeks)
        .bind(&self.reassessment_required)
        .bind(&self.phased_return_applicable)
        .bind(&self.phased_return_template)
        .bind(self.phased_return_target_date)
        .bind(&self.phased_return_schedule_json)
        .bind(&self.phased_return_support_contact)
        .bind(&self.workstation_review_required)
        .bind(&self.additional_adjustments_text)
        .bind(&self.review_location)
        .bind(self.review_date)
        .bind(&self.occupational_health_referral_made)
        .bind(&self.dvla_notification_required)
        .bind(&self.employer_oh_notified)
        .bind(&self.return_to_work_meeting_scheduled)
        .bind(&self.maternity_certificate_reference)
        .bind(&self.final_notes)
        .bind(&self.signature_svg)
        .bind(self.signed_at)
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
            "UPDATE return_to_works SET patient_id = $2, clinician_id = $3, employer_id = \
            $4, status = $5, statement_kind = $6, assessment_date = $7, assessment_time \
            = $8, absence_first_day = $9, absence_total_calendar_days = $10, \
            prior_med3_reference = $11, prior_self_certification_reference = $12, \
            primary_diagnosis_text = $13, primary_diagnosis_snomed = $14, \
            primary_diagnosis_icd10 = $15, comorbid_conditions = $16, mechanism = $17, \
            workplace_cause = $18, riddor_reference = $19, current_medications = $20, \
            ongoing_therapy = $21, last_consultation_date = $22, \
            anticipated_recovery_trajectory = $23, specialist_followup_required = $24, \
            mobility = $25, manual_handling_capacity_kg = $26, cognition = $27, mood = \
            $28, sleep = $29, pain_score_0_10 = $30, driving_capacity = $31, \
            standing_tolerance_minutes = $32, sitting_tolerance_minutes = $33, \
            screen_tolerance_minutes = $34, adl_independence = $35, \
            fitness_statement_computed = $36, fitness_statement_final = $37, \
            clinician_override = $38, clinician_override_reason = $39, \
            clinician_confidence = $40, valid_from = $41, valid_until = $42, \
            validity_weeks = $43, reassessment_required = $44, phased_return_applicable \
            = $45, phased_return_template = $46, phased_return_target_date = $47, \
            phased_return_schedule_json = $48, phased_return_support_contact = $49, \
            workstation_review_required = $50, additional_adjustments_text = $51, \
            review_location = $52, review_date = $53, occupational_health_referral_made \
            = $54, dvla_notification_required = $55, employer_oh_notified = $56, \
            return_to_work_meeting_scheduled = $57, maternity_certificate_reference = \
            $58, final_notes = $59, signature_svg = $60, signed_at = $61, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($62::timestamptz IS NULL OR updated_at = $62) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.employer_id)
        .bind(&self.status)
        .bind(&self.statement_kind)
        .bind(self.assessment_date)
        .bind(&self.assessment_time)
        .bind(self.absence_first_day)
        .bind(self.absence_total_calendar_days)
        .bind(&self.prior_med3_reference)
        .bind(&self.prior_self_certification_reference)
        .bind(&self.primary_diagnosis_text)
        .bind(&self.primary_diagnosis_snomed)
        .bind(&self.primary_diagnosis_icd10)
        .bind(&self.comorbid_conditions)
        .bind(&self.mechanism)
        .bind(&self.workplace_cause)
        .bind(&self.riddor_reference)
        .bind(&self.current_medications)
        .bind(&self.ongoing_therapy)
        .bind(self.last_consultation_date)
        .bind(&self.anticipated_recovery_trajectory)
        .bind(&self.specialist_followup_required)
        .bind(&self.mobility)
        .bind(self.manual_handling_capacity_kg)
        .bind(&self.cognition)
        .bind(&self.mood)
        .bind(&self.sleep)
        .bind(self.pain_score_0_10)
        .bind(&self.driving_capacity)
        .bind(self.standing_tolerance_minutes)
        .bind(self.sitting_tolerance_minutes)
        .bind(self.screen_tolerance_minutes)
        .bind(&self.adl_independence)
        .bind(&self.fitness_statement_computed)
        .bind(&self.fitness_statement_final)
        .bind(&self.clinician_override)
        .bind(&self.clinician_override_reason)
        .bind(&self.clinician_confidence)
        .bind(self.valid_from)
        .bind(self.valid_until)
        .bind(self.validity_weeks)
        .bind(&self.reassessment_required)
        .bind(&self.phased_return_applicable)
        .bind(&self.phased_return_template)
        .bind(self.phased_return_target_date)
        .bind(&self.phased_return_schedule_json)
        .bind(&self.phased_return_support_contact)
        .bind(&self.workstation_review_required)
        .bind(&self.additional_adjustments_text)
        .bind(&self.review_location)
        .bind(self.review_date)
        .bind(&self.occupational_health_referral_made)
        .bind(&self.dvla_notification_required)
        .bind(&self.employer_oh_notified)
        .bind(&self.return_to_work_meeting_scheduled)
        .bind(&self.maternity_certificate_reference)
        .bind(&self.final_notes)
        .bind(&self.signature_svg)
        .bind(self.signed_at)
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
    pub employer_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub statement_kind: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_time: PatchNullable<String>,
    #[serde(default)]
    pub absence_first_day: PatchNullable<Date>,
    #[serde(default)]
    pub absence_total_calendar_days: PatchNullable<i32>,
    #[serde(default)]
    pub prior_med3_reference: PatchValue<String>,
    #[serde(default)]
    pub prior_self_certification_reference: PatchValue<String>,
    #[serde(default)]
    pub primary_diagnosis_text: PatchValue<String>,
    #[serde(default)]
    pub primary_diagnosis_snomed: PatchValue<String>,
    #[serde(default)]
    pub primary_diagnosis_icd10: PatchValue<String>,
    #[serde(default)]
    pub comorbid_conditions: PatchValue<String>,
    #[serde(default)]
    pub mechanism: PatchValue<String>,
    #[serde(default)]
    pub workplace_cause: PatchValue<String>,
    #[serde(default)]
    pub riddor_reference: PatchValue<String>,
    #[serde(default)]
    pub current_medications: PatchValue<String>,
    #[serde(default)]
    pub ongoing_therapy: PatchValue<String>,
    #[serde(default)]
    pub last_consultation_date: PatchNullable<Date>,
    #[serde(default)]
    pub anticipated_recovery_trajectory: PatchValue<String>,
    #[serde(default)]
    pub specialist_followup_required: PatchValue<String>,
    #[serde(default)]
    pub mobility: PatchValue<String>,
    #[serde(default)]
    pub manual_handling_capacity_kg: PatchNullable<f64>,
    #[serde(default)]
    pub cognition: PatchValue<String>,
    #[serde(default)]
    pub mood: PatchValue<String>,
    #[serde(default)]
    pub sleep: PatchValue<String>,
    #[serde(default)]
    pub pain_score_0_10: PatchNullable<i32>,
    #[serde(default)]
    pub driving_capacity: PatchValue<String>,
    #[serde(default)]
    pub standing_tolerance_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub sitting_tolerance_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub screen_tolerance_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub adl_independence: PatchValue<String>,
    #[serde(default)]
    pub fitness_statement_computed: PatchValue<String>,
    #[serde(default)]
    pub fitness_statement_final: PatchValue<String>,
    #[serde(default)]
    pub clinician_override: PatchValue<String>,
    #[serde(default)]
    pub clinician_override_reason: PatchValue<String>,
    #[serde(default)]
    pub clinician_confidence: PatchValue<String>,
    #[serde(default)]
    pub valid_from: PatchNullable<Date>,
    #[serde(default)]
    pub valid_until: PatchNullable<Date>,
    #[serde(default)]
    pub validity_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub reassessment_required: PatchValue<String>,
    #[serde(default)]
    pub phased_return_applicable: PatchValue<String>,
    #[serde(default)]
    pub phased_return_template: PatchValue<String>,
    #[serde(default)]
    pub phased_return_target_date: PatchNullable<Date>,
    #[serde(default)]
    pub phased_return_schedule_json: PatchValue<serde_json::Value>,
    #[serde(default)]
    pub phased_return_support_contact: PatchValue<String>,
    #[serde(default)]
    pub workstation_review_required: PatchValue<String>,
    #[serde(default)]
    pub additional_adjustments_text: PatchValue<String>,
    #[serde(default)]
    pub review_location: PatchValue<String>,
    #[serde(default)]
    pub review_date: PatchNullable<Date>,
    #[serde(default)]
    pub occupational_health_referral_made: PatchValue<String>,
    #[serde(default)]
    pub dvla_notification_required: PatchValue<String>,
    #[serde(default)]
    pub employer_oh_notified: PatchValue<String>,
    #[serde(default)]
    pub return_to_work_meeting_scheduled: PatchValue<String>,
    #[serde(default)]
    pub maternity_certificate_reference: PatchValue<String>,
    #[serde(default)]
    pub final_notes: PatchValue<String>,
    #[serde(default)]
    pub signature_svg: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            employer_id: self.employer_id.apply(current.employer_id),
            status: self.status.apply(current.status),
            statement_kind: self.statement_kind.apply(current.statement_kind),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_time: self.assessment_time.apply(current.assessment_time),
            absence_first_day: self.absence_first_day.apply(current.absence_first_day),
            absence_total_calendar_days: self.absence_total_calendar_days.apply(current.absence_total_calendar_days),
            prior_med3_reference: self.prior_med3_reference.apply(current.prior_med3_reference),
            prior_self_certification_reference: self.prior_self_certification_reference.apply(current.prior_self_certification_reference),
            primary_diagnosis_text: self.primary_diagnosis_text.apply(current.primary_diagnosis_text),
            primary_diagnosis_snomed: self.primary_diagnosis_snomed.apply(current.primary_diagnosis_snomed),
            primary_diagnosis_icd10: self.primary_diagnosis_icd10.apply(current.primary_diagnosis_icd10),
            comorbid_conditions: self.comorbid_conditions.apply(current.comorbid_conditions),
            mechanism: self.mechanism.apply(current.mechanism),
            workplace_cause: self.workplace_cause.apply(current.workplace_cause),
            riddor_reference: self.riddor_reference.apply(current.riddor_reference),
            current_medications: self.current_medications.apply(current.current_medications),
            ongoing_therapy: self.ongoing_therapy.apply(current.ongoing_therapy),
            last_consultation_date: self.last_consultation_date.apply(current.last_consultation_date),
            anticipated_recovery_trajectory: self.anticipated_recovery_trajectory.apply(current.anticipated_recovery_trajectory),
            specialist_followup_required: self.specialist_followup_required.apply(current.specialist_followup_required),
            mobility: self.mobility.apply(current.mobility),
            manual_handling_capacity_kg: self.manual_handling_capacity_kg.apply(current.manual_handling_capacity_kg),
            cognition: self.cognition.apply(current.cognition),
            mood: self.mood.apply(current.mood),
            sleep: self.sleep.apply(current.sleep),
            pain_score_0_10: self.pain_score_0_10.apply(current.pain_score_0_10),
            driving_capacity: self.driving_capacity.apply(current.driving_capacity),
            standing_tolerance_minutes: self.standing_tolerance_minutes.apply(current.standing_tolerance_minutes),
            sitting_tolerance_minutes: self.sitting_tolerance_minutes.apply(current.sitting_tolerance_minutes),
            screen_tolerance_minutes: self.screen_tolerance_minutes.apply(current.screen_tolerance_minutes),
            adl_independence: self.adl_independence.apply(current.adl_independence),
            fitness_statement_computed: self.fitness_statement_computed.apply(current.fitness_statement_computed),
            fitness_statement_final: self.fitness_statement_final.apply(current.fitness_statement_final),
            clinician_override: self.clinician_override.apply(current.clinician_override),
            clinician_override_reason: self.clinician_override_reason.apply(current.clinician_override_reason),
            clinician_confidence: self.clinician_confidence.apply(current.clinician_confidence),
            valid_from: self.valid_from.apply(current.valid_from),
            valid_until: self.valid_until.apply(current.valid_until),
            validity_weeks: self.validity_weeks.apply(current.validity_weeks),
            reassessment_required: self.reassessment_required.apply(current.reassessment_required),
            phased_return_applicable: self.phased_return_applicable.apply(current.phased_return_applicable),
            phased_return_template: self.phased_return_template.apply(current.phased_return_template),
            phased_return_target_date: self.phased_return_target_date.apply(current.phased_return_target_date),
            phased_return_schedule_json: self.phased_return_schedule_json.apply(current.phased_return_schedule_json),
            phased_return_support_contact: self.phased_return_support_contact.apply(current.phased_return_support_contact),
            workstation_review_required: self.workstation_review_required.apply(current.workstation_review_required),
            additional_adjustments_text: self.additional_adjustments_text.apply(current.additional_adjustments_text),
            review_location: self.review_location.apply(current.review_location),
            review_date: self.review_date.apply(current.review_date),
            occupational_health_referral_made: self.occupational_health_referral_made.apply(current.occupational_health_referral_made),
            dvla_notification_required: self.dvla_notification_required.apply(current.dvla_notification_required),
            employer_oh_notified: self.employer_oh_notified.apply(current.employer_oh_notified),
            return_to_work_meeting_scheduled: self.return_to_work_meeting_scheduled.apply(current.return_to_work_meeting_scheduled),
            maternity_certificate_reference: self.maternity_certificate_reference.apply(current.maternity_certificate_reference),
            final_notes: self.final_notes.apply(current.final_notes),
            signature_svg: self.signature_svg.apply(current.signature_svg),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/return-to-work/return_to_works/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
