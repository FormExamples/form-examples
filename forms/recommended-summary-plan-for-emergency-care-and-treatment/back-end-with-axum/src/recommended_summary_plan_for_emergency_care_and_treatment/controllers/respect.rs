#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::respect::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub person_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub identifier: String,
    #[validate(length(max = TEXT_MAX))]
    pub address: String,
    #[validate(length(max = TEXT_MAX))]
    pub key_contact: String,
    #[validate(length(max = TEXT_MAX))]
    pub health_summary: String,
    #[validate(length(max = TEXT_MAX))]
    pub diagnoses: String,
    #[validate(length(max = TEXT_MAX))]
    pub existing_documents: String,
    #[validate(length(max = TEXT_MAX))]
    pub what_matters: String,
    #[validate(length(max = TEXT_MAX))]
    pub care_preferences: String,
    pub priority_balance: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommended_interventions: String,
    #[validate(length(max = TEXT_MAX))]
    pub not_recommended_interventions: String,
    pub cpr_recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub cpr_rationale: String,
    pub cpr_discussed: String,
    pub hospital_transfer: String,
    pub critical_care_admission: String,
    #[validate(length(max = TEXT_MAX))]
    pub treatment_ceilings: String,
    pub has_capacity: String,
    #[validate(length(max = TEXT_MAX))]
    pub capacity_assessment: String,
    pub involvement: String,
    #[validate(length(max = TEXT_MAX))]
    pub proxy_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_name: String,
    pub clinician_role: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_registration: String,
    #[validate(length(max = TEXT_MAX))]
    pub signature: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub senior_endorsement: String,
    #[validate(length(max = TEXT_MAX))]
    pub emergency_contacts: String,
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO respect (patient_id, clinician_id, person_name, date_of_birth, \
            identifier, address, key_contact, health_summary, diagnoses, existing_documents, \
            what_matters, care_preferences, priority_balance, recommended_interventions, \
            not_recommended_interventions, cpr_recommendation, cpr_rationale, cpr_discussed, \
            hospital_transfer, critical_care_admission, treatment_ceilings, has_capacity, \
            capacity_assessment, involvement, proxy_details, clinician_name, clinician_role, \
            clinician_registration, signature, signed_at, senior_endorsement, \
            emergency_contacts, review_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, \
            $27, $28, $29, $30, $31, $32, $33) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.person_name)
        .bind(self.date_of_birth)
        .bind(&self.identifier)
        .bind(&self.address)
        .bind(&self.key_contact)
        .bind(&self.health_summary)
        .bind(&self.diagnoses)
        .bind(&self.existing_documents)
        .bind(&self.what_matters)
        .bind(&self.care_preferences)
        .bind(&self.priority_balance)
        .bind(&self.recommended_interventions)
        .bind(&self.not_recommended_interventions)
        .bind(&self.cpr_recommendation)
        .bind(&self.cpr_rationale)
        .bind(&self.cpr_discussed)
        .bind(&self.hospital_transfer)
        .bind(&self.critical_care_admission)
        .bind(&self.treatment_ceilings)
        .bind(&self.has_capacity)
        .bind(&self.capacity_assessment)
        .bind(&self.involvement)
        .bind(&self.proxy_details)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(&self.clinician_registration)
        .bind(&self.signature)
        .bind(self.signed_at)
        .bind(&self.senior_endorsement)
        .bind(&self.emergency_contacts)
        .bind(self.review_date)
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
            "UPDATE respect SET patient_id = $2, clinician_id = $3, person_name = $4, \
            date_of_birth = $5, identifier = $6, address = $7, key_contact = $8, \
            health_summary = $9, diagnoses = $10, existing_documents = $11, what_matters \
            = $12, care_preferences = $13, priority_balance = $14, \
            recommended_interventions = $15, not_recommended_interventions = $16, \
            cpr_recommendation = $17, cpr_rationale = $18, cpr_discussed = $19, \
            hospital_transfer = $20, critical_care_admission = $21, treatment_ceilings = \
            $22, has_capacity = $23, capacity_assessment = $24, involvement = $25, \
            proxy_details = $26, clinician_name = $27, clinician_role = $28, \
            clinician_registration = $29, signature = $30, signed_at = $31, \
            senior_endorsement = $32, emergency_contacts = $33, review_date = $34, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($35::timestamptz IS NULL OR updated_at = $35) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.person_name)
        .bind(self.date_of_birth)
        .bind(&self.identifier)
        .bind(&self.address)
        .bind(&self.key_contact)
        .bind(&self.health_summary)
        .bind(&self.diagnoses)
        .bind(&self.existing_documents)
        .bind(&self.what_matters)
        .bind(&self.care_preferences)
        .bind(&self.priority_balance)
        .bind(&self.recommended_interventions)
        .bind(&self.not_recommended_interventions)
        .bind(&self.cpr_recommendation)
        .bind(&self.cpr_rationale)
        .bind(&self.cpr_discussed)
        .bind(&self.hospital_transfer)
        .bind(&self.critical_care_admission)
        .bind(&self.treatment_ceilings)
        .bind(&self.has_capacity)
        .bind(&self.capacity_assessment)
        .bind(&self.involvement)
        .bind(&self.proxy_details)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(&self.clinician_registration)
        .bind(&self.signature)
        .bind(self.signed_at)
        .bind(&self.senior_endorsement)
        .bind(&self.emergency_contacts)
        .bind(self.review_date)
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
    pub person_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub identifier: PatchValue<String>,
    #[serde(default)]
    pub address: PatchValue<String>,
    #[serde(default)]
    pub key_contact: PatchValue<String>,
    #[serde(default)]
    pub health_summary: PatchValue<String>,
    #[serde(default)]
    pub diagnoses: PatchValue<String>,
    #[serde(default)]
    pub existing_documents: PatchValue<String>,
    #[serde(default)]
    pub what_matters: PatchValue<String>,
    #[serde(default)]
    pub care_preferences: PatchValue<String>,
    #[serde(default)]
    pub priority_balance: PatchValue<String>,
    #[serde(default)]
    pub recommended_interventions: PatchValue<String>,
    #[serde(default)]
    pub not_recommended_interventions: PatchValue<String>,
    #[serde(default)]
    pub cpr_recommendation: PatchValue<String>,
    #[serde(default)]
    pub cpr_rationale: PatchValue<String>,
    #[serde(default)]
    pub cpr_discussed: PatchValue<String>,
    #[serde(default)]
    pub hospital_transfer: PatchValue<String>,
    #[serde(default)]
    pub critical_care_admission: PatchValue<String>,
    #[serde(default)]
    pub treatment_ceilings: PatchValue<String>,
    #[serde(default)]
    pub has_capacity: PatchValue<String>,
    #[serde(default)]
    pub capacity_assessment: PatchValue<String>,
    #[serde(default)]
    pub involvement: PatchValue<String>,
    #[serde(default)]
    pub proxy_details: PatchValue<String>,
    #[serde(default)]
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub clinician_registration: PatchValue<String>,
    #[serde(default)]
    pub signature: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub senior_endorsement: PatchValue<String>,
    #[serde(default)]
    pub emergency_contacts: PatchValue<String>,
    #[serde(default)]
    pub review_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            person_name: self.person_name.apply(current.person_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            identifier: self.identifier.apply(current.identifier),
            address: self.address.apply(current.address),
            key_contact: self.key_contact.apply(current.key_contact),
            health_summary: self.health_summary.apply(current.health_summary),
            diagnoses: self.diagnoses.apply(current.diagnoses),
            existing_documents: self.existing_documents.apply(current.existing_documents),
            what_matters: self.what_matters.apply(current.what_matters),
            care_preferences: self.care_preferences.apply(current.care_preferences),
            priority_balance: self.priority_balance.apply(current.priority_balance),
            recommended_interventions: self.recommended_interventions.apply(current.recommended_interventions),
            not_recommended_interventions: self.not_recommended_interventions.apply(current.not_recommended_interventions),
            cpr_recommendation: self.cpr_recommendation.apply(current.cpr_recommendation),
            cpr_rationale: self.cpr_rationale.apply(current.cpr_rationale),
            cpr_discussed: self.cpr_discussed.apply(current.cpr_discussed),
            hospital_transfer: self.hospital_transfer.apply(current.hospital_transfer),
            critical_care_admission: self.critical_care_admission.apply(current.critical_care_admission),
            treatment_ceilings: self.treatment_ceilings.apply(current.treatment_ceilings),
            has_capacity: self.has_capacity.apply(current.has_capacity),
            capacity_assessment: self.capacity_assessment.apply(current.capacity_assessment),
            involvement: self.involvement.apply(current.involvement),
            proxy_details: self.proxy_details.apply(current.proxy_details),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            clinician_registration: self.clinician_registration.apply(current.clinician_registration),
            signature: self.signature.apply(current.signature),
            signed_at: self.signed_at.apply(current.signed_at),
            senior_endorsement: self.senior_endorsement.apply(current.senior_endorsement),
            emergency_contacts: self.emergency_contacts.apply(current.emergency_contacts),
            review_date: self.review_date.apply(current.review_date),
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
        .prefix("api/recommended-summary-plan-for-emergency-care-and-treatment/respect/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
