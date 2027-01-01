#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::family_general_waiting_list_cards::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub practitioner_id: Uuid,
    pub status: String,
    #[validate(custom(function = "plausible_date"))]
    pub entry_date: Option<Date>,
    pub entry_time: Option<String>,
    pub referral_source: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    pub referral_letter_reference: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason_for_referral: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_condition: String,
    pub icd_10_code: String,
    pub snomed_ct_code: String,
    pub suspected_cancer: String,
    pub list_name: String,
    pub specialty: String,
    pub sub_specialty: String,
    #[validate(length(max = TEXT_MAX))]
    pub procedure_description: String,
    pub opcs_4_code: String,
    pub clinical_priority: String,
    #[validate(custom(function = "plausible_date"))]
    pub rtt_clock_start_date: Option<Date>,
    pub expected_procedure_type: String,
    pub expected_wait_weeks: Option<i32>,
    pub consent_to_reminders: String,
    #[validate(length(max = TEXT_MAX))]
    pub communication_notes: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO family_general_waiting_list_cards (patient_id, practitioner_id, \
            status, entry_date, entry_time, referral_source, referral_date, \
            referral_letter_reference, reason_for_referral, presenting_condition, \
            icd_10_code, snomed_ct_code, suspected_cancer, list_name, specialty, \
            sub_specialty, procedure_description, opcs_4_code, clinical_priority, \
            rtt_clock_start_date, expected_procedure_type, expected_wait_weeks, \
            consent_to_reminders, communication_notes, additional_notes, signed_at) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, \
            $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.practitioner_id)
        .bind(&self.status)
        .bind(self.entry_date)
        .bind(&self.entry_time)
        .bind(&self.referral_source)
        .bind(self.referral_date)
        .bind(&self.referral_letter_reference)
        .bind(&self.reason_for_referral)
        .bind(&self.presenting_condition)
        .bind(&self.icd_10_code)
        .bind(&self.snomed_ct_code)
        .bind(&self.suspected_cancer)
        .bind(&self.list_name)
        .bind(&self.specialty)
        .bind(&self.sub_specialty)
        .bind(&self.procedure_description)
        .bind(&self.opcs_4_code)
        .bind(&self.clinical_priority)
        .bind(self.rtt_clock_start_date)
        .bind(&self.expected_procedure_type)
        .bind(self.expected_wait_weeks)
        .bind(&self.consent_to_reminders)
        .bind(&self.communication_notes)
        .bind(&self.additional_notes)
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
            "UPDATE family_general_waiting_list_cards SET patient_id = $2, \
            practitioner_id = $3, status = $4, entry_date = $5, entry_time = $6, \
            referral_source = $7, referral_date = $8, referral_letter_reference = $9, \
            reason_for_referral = $10, presenting_condition = $11, icd_10_code = $12, \
            snomed_ct_code = $13, suspected_cancer = $14, list_name = $15, specialty = \
            $16, sub_specialty = $17, procedure_description = $18, opcs_4_code = $19, \
            clinical_priority = $20, rtt_clock_start_date = $21, expected_procedure_type \
            = $22, expected_wait_weeks = $23, consent_to_reminders = $24, \
            communication_notes = $25, additional_notes = $26, signed_at = $27, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.practitioner_id)
        .bind(&self.status)
        .bind(self.entry_date)
        .bind(&self.entry_time)
        .bind(&self.referral_source)
        .bind(self.referral_date)
        .bind(&self.referral_letter_reference)
        .bind(&self.reason_for_referral)
        .bind(&self.presenting_condition)
        .bind(&self.icd_10_code)
        .bind(&self.snomed_ct_code)
        .bind(&self.suspected_cancer)
        .bind(&self.list_name)
        .bind(&self.specialty)
        .bind(&self.sub_specialty)
        .bind(&self.procedure_description)
        .bind(&self.opcs_4_code)
        .bind(&self.clinical_priority)
        .bind(self.rtt_clock_start_date)
        .bind(&self.expected_procedure_type)
        .bind(self.expected_wait_weeks)
        .bind(&self.consent_to_reminders)
        .bind(&self.communication_notes)
        .bind(&self.additional_notes)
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
    pub practitioner_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub entry_date: PatchNullable<Date>,
    #[serde(default)]
    pub entry_time: PatchNullable<String>,
    #[serde(default)]
    pub referral_source: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub referral_letter_reference: PatchValue<String>,
    #[serde(default)]
    pub reason_for_referral: PatchValue<String>,
    #[serde(default)]
    pub presenting_condition: PatchValue<String>,
    #[serde(default)]
    pub icd_10_code: PatchValue<String>,
    #[serde(default)]
    pub snomed_ct_code: PatchValue<String>,
    #[serde(default)]
    pub suspected_cancer: PatchValue<String>,
    #[serde(default)]
    pub list_name: PatchValue<String>,
    #[serde(default)]
    pub specialty: PatchValue<String>,
    #[serde(default)]
    pub sub_specialty: PatchValue<String>,
    #[serde(default)]
    pub procedure_description: PatchValue<String>,
    #[serde(default)]
    pub opcs_4_code: PatchValue<String>,
    #[serde(default)]
    pub clinical_priority: PatchValue<String>,
    #[serde(default)]
    pub rtt_clock_start_date: PatchNullable<Date>,
    #[serde(default)]
    pub expected_procedure_type: PatchValue<String>,
    #[serde(default)]
    pub expected_wait_weeks: PatchNullable<i32>,
    #[serde(default)]
    pub consent_to_reminders: PatchValue<String>,
    #[serde(default)]
    pub communication_notes: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            practitioner_id: self.practitioner_id.apply(current.practitioner_id),
            status: self.status.apply(current.status),
            entry_date: self.entry_date.apply(current.entry_date),
            entry_time: self.entry_time.apply(current.entry_time),
            referral_source: self.referral_source.apply(current.referral_source),
            referral_date: self.referral_date.apply(current.referral_date),
            referral_letter_reference: self.referral_letter_reference.apply(current.referral_letter_reference),
            reason_for_referral: self.reason_for_referral.apply(current.reason_for_referral),
            presenting_condition: self.presenting_condition.apply(current.presenting_condition),
            icd_10_code: self.icd_10_code.apply(current.icd_10_code),
            snomed_ct_code: self.snomed_ct_code.apply(current.snomed_ct_code),
            suspected_cancer: self.suspected_cancer.apply(current.suspected_cancer),
            list_name: self.list_name.apply(current.list_name),
            specialty: self.specialty.apply(current.specialty),
            sub_specialty: self.sub_specialty.apply(current.sub_specialty),
            procedure_description: self.procedure_description.apply(current.procedure_description),
            opcs_4_code: self.opcs_4_code.apply(current.opcs_4_code),
            clinical_priority: self.clinical_priority.apply(current.clinical_priority),
            rtt_clock_start_date: self.rtt_clock_start_date.apply(current.rtt_clock_start_date),
            expected_procedure_type: self.expected_procedure_type.apply(current.expected_procedure_type),
            expected_wait_weeks: self.expected_wait_weeks.apply(current.expected_wait_weeks),
            consent_to_reminders: self.consent_to_reminders.apply(current.consent_to_reminders),
            communication_notes: self.communication_notes.apply(current.communication_notes),
            additional_notes: self.additional_notes.apply(current.additional_notes),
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
        .prefix("api/family-and-general-medicine-waiting-list-card/family_general_waiting_list_cards/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
