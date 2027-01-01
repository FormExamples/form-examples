#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::general_practitioner_referral_letters::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub patient_identifier: String,
    pub referrer_role: String,
    #[validate(length(max = TEXT_MAX))]
    pub referring_practice: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub access_needs: String,
    #[validate(length(max = TEXT_MAX))]
    pub referral_specialty: String,
    #[validate(length(max = TEXT_MAX))]
    pub named_clinician: String,
    #[validate(length(max = TEXT_MAX))]
    pub receiving_organisation: String,
    pub urgency: String,
    #[validate(length(max = TEXT_MAX))]
    pub urgency_reason: String,
    #[validate(length(max = TEXT_MAX))]
    pub suspected_cancer_criterion: String,
    #[validate(length(max = TEXT_MAX))]
    pub suspected_cancer_pathway: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason_for_referral: String,
    #[validate(length(max = TEXT_MAX))]
    pub relevant_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_problem: String,
    #[validate(length(max = TEXT_MAX))]
    pub symptom_duration: String,
    #[validate(length(max = TEXT_MAX))]
    pub red_flag_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub examination_findings: String,
    #[validate(length(max = TEXT_MAX))]
    pub investigation_results: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_medications: String,
    #[validate(length(max = TEXT_MAX))]
    pub allergies: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_expectations: String,
    pub consent_to_share: String,
    #[validate(length(max = TEXT_MAX))]
    pub safety_netting: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO general_practitioner_referral_letters (patient_id, clinician_id, \
            patient_identifier, referrer_role, referring_practice, referral_date, \
            access_needs, referral_specialty, named_clinician, receiving_organisation, \
            urgency, urgency_reason, suspected_cancer_criterion, suspected_cancer_pathway, \
            reason_for_referral, relevant_history, presenting_problem, symptom_duration, \
            red_flag_symptoms, examination_findings, investigation_results, \
            current_medications, allergies, patient_expectations, consent_to_share, \
            safety_netting, clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, \
            $27) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.patient_identifier)
        .bind(&self.referrer_role)
        .bind(&self.referring_practice)
        .bind(self.referral_date)
        .bind(&self.access_needs)
        .bind(&self.referral_specialty)
        .bind(&self.named_clinician)
        .bind(&self.receiving_organisation)
        .bind(&self.urgency)
        .bind(&self.urgency_reason)
        .bind(&self.suspected_cancer_criterion)
        .bind(&self.suspected_cancer_pathway)
        .bind(&self.reason_for_referral)
        .bind(&self.relevant_history)
        .bind(&self.presenting_problem)
        .bind(&self.symptom_duration)
        .bind(&self.red_flag_symptoms)
        .bind(&self.examination_findings)
        .bind(&self.investigation_results)
        .bind(&self.current_medications)
        .bind(&self.allergies)
        .bind(&self.patient_expectations)
        .bind(&self.consent_to_share)
        .bind(&self.safety_netting)
        .bind(&self.clinical_note)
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
            "UPDATE general_practitioner_referral_letters SET patient_id = $2, \
            clinician_id = $3, patient_identifier = $4, referrer_role = $5, \
            referring_practice = $6, referral_date = $7, access_needs = $8, \
            referral_specialty = $9, named_clinician = $10, receiving_organisation = \
            $11, urgency = $12, urgency_reason = $13, suspected_cancer_criterion = $14, \
            suspected_cancer_pathway = $15, reason_for_referral = $16, relevant_history \
            = $17, presenting_problem = $18, symptom_duration = $19, red_flag_symptoms = \
            $20, examination_findings = $21, investigation_results = $22, \
            current_medications = $23, allergies = $24, patient_expectations = $25, \
            consent_to_share = $26, safety_netting = $27, clinical_note = $28, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.patient_identifier)
        .bind(&self.referrer_role)
        .bind(&self.referring_practice)
        .bind(self.referral_date)
        .bind(&self.access_needs)
        .bind(&self.referral_specialty)
        .bind(&self.named_clinician)
        .bind(&self.receiving_organisation)
        .bind(&self.urgency)
        .bind(&self.urgency_reason)
        .bind(&self.suspected_cancer_criterion)
        .bind(&self.suspected_cancer_pathway)
        .bind(&self.reason_for_referral)
        .bind(&self.relevant_history)
        .bind(&self.presenting_problem)
        .bind(&self.symptom_duration)
        .bind(&self.red_flag_symptoms)
        .bind(&self.examination_findings)
        .bind(&self.investigation_results)
        .bind(&self.current_medications)
        .bind(&self.allergies)
        .bind(&self.patient_expectations)
        .bind(&self.consent_to_share)
        .bind(&self.safety_netting)
        .bind(&self.clinical_note)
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
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub referrer_role: PatchValue<String>,
    #[serde(default)]
    pub referring_practice: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub access_needs: PatchValue<String>,
    #[serde(default)]
    pub referral_specialty: PatchValue<String>,
    #[serde(default)]
    pub named_clinician: PatchValue<String>,
    #[serde(default)]
    pub receiving_organisation: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub urgency_reason: PatchValue<String>,
    #[serde(default)]
    pub suspected_cancer_criterion: PatchValue<String>,
    #[serde(default)]
    pub suspected_cancer_pathway: PatchValue<String>,
    #[serde(default)]
    pub reason_for_referral: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub presenting_problem: PatchValue<String>,
    #[serde(default)]
    pub symptom_duration: PatchValue<String>,
    #[serde(default)]
    pub red_flag_symptoms: PatchValue<String>,
    #[serde(default)]
    pub examination_findings: PatchValue<String>,
    #[serde(default)]
    pub investigation_results: PatchValue<String>,
    #[serde(default)]
    pub current_medications: PatchValue<String>,
    #[serde(default)]
    pub allergies: PatchValue<String>,
    #[serde(default)]
    pub patient_expectations: PatchValue<String>,
    #[serde(default)]
    pub consent_to_share: PatchValue<String>,
    #[serde(default)]
    pub safety_netting: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            referrer_role: self.referrer_role.apply(current.referrer_role),
            referring_practice: self.referring_practice.apply(current.referring_practice),
            referral_date: self.referral_date.apply(current.referral_date),
            access_needs: self.access_needs.apply(current.access_needs),
            referral_specialty: self.referral_specialty.apply(current.referral_specialty),
            named_clinician: self.named_clinician.apply(current.named_clinician),
            receiving_organisation: self.receiving_organisation.apply(current.receiving_organisation),
            urgency: self.urgency.apply(current.urgency),
            urgency_reason: self.urgency_reason.apply(current.urgency_reason),
            suspected_cancer_criterion: self.suspected_cancer_criterion.apply(current.suspected_cancer_criterion),
            suspected_cancer_pathway: self.suspected_cancer_pathway.apply(current.suspected_cancer_pathway),
            reason_for_referral: self.reason_for_referral.apply(current.reason_for_referral),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            presenting_problem: self.presenting_problem.apply(current.presenting_problem),
            symptom_duration: self.symptom_duration.apply(current.symptom_duration),
            red_flag_symptoms: self.red_flag_symptoms.apply(current.red_flag_symptoms),
            examination_findings: self.examination_findings.apply(current.examination_findings),
            investigation_results: self.investigation_results.apply(current.investigation_results),
            current_medications: self.current_medications.apply(current.current_medications),
            allergies: self.allergies.apply(current.allergies),
            patient_expectations: self.patient_expectations.apply(current.patient_expectations),
            consent_to_share: self.consent_to_share.apply(current.consent_to_share),
            safety_netting: self.safety_netting.apply(current.safety_netting),
            clinical_note: self.clinical_note.apply(current.clinical_note),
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
        .prefix("api/general-practitioner-referral-letter/general_practitioner_referral_letters/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
