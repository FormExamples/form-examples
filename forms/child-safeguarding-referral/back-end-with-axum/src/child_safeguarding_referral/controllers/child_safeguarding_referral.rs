#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::child_safeguarding_referrals::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub referrer_organisation: String,
    pub referred_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub relationship_to_child: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub child_age: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub child_setting: String,
    #[validate(length(max = TEXT_MAX))]
    pub child_reference: String,
    #[validate(length(max = TEXT_MAX))]
    pub child_ethnicity: String,
    #[validate(length(max = TEXT_MAX))]
    pub child_first_language: String,
    #[validate(length(max = TEXT_MAX))]
    pub child_disability: String,
    #[validate(length(max = TEXT_MAX))]
    pub carers: String,
    #[validate(length(max = TEXT_MAX))]
    pub household_members: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_children: String,
    #[validate(length(max = TEXT_MAX))]
    pub professionals_involved: String,
    #[validate(length(max = TEXT_MAX))]
    pub concern_description: String,
    #[validate(length(max = TEXT_MAX))]
    pub concern_onset: String,
    pub child_disclosed: String,
    #[validate(length(max = TEXT_MAX))]
    pub referrer_observations: String,
    pub primary_category: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_categories: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_evidence: String,
    pub immediate_danger: String,
    #[validate(length(max = TEXT_MAX))]
    pub child_whereabouts: String,
    #[validate(length(max = TEXT_MAX))]
    pub who_with_child: String,
    pub alleged_person_in_contact: String,
    pub other_children_at_risk: String,
    pub consent_sought: String,
    pub consent_status: String,
    pub sharing_basis_without_consent: String,
    pub family_aware: String,
    #[validate(length(max = TEXT_MAX))]
    pub unsafe_to_inform_reason: String,
    #[validate(length(max = TEXT_MAX))]
    pub agencies_contacted: String,
    pub strategy_discussion_held: String,
    #[validate(length(max = TEXT_MAX))]
    pub previous_safeguarding_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub requested_action: String,
    pub referrer_declaration: String,
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO child_safeguarding_referrals (patient_id, clinician_id, \
            referrer_organisation, referred_at, relationship_to_child, child_age, \
            child_setting, child_reference, child_ethnicity, child_first_language, \
            child_disability, carers, household_members, other_children, \
            professionals_involved, concern_description, concern_onset, child_disclosed, \
            referrer_observations, primary_category, additional_categories, \
            presenting_evidence, immediate_danger, child_whereabouts, who_with_child, \
            alleged_person_in_contact, other_children_at_risk, consent_sought, \
            consent_status, sharing_basis_without_consent, family_aware, \
            unsafe_to_inform_reason, agencies_contacted, strategy_discussion_held, \
            previous_safeguarding_history, requested_action, referrer_declaration, notes) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, \
            $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, \
            $33, $34, $35, $36, $37, $38) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.referrer_organisation)
        .bind(self.referred_at)
        .bind(&self.relationship_to_child)
        .bind(self.child_age)
        .bind(&self.child_setting)
        .bind(&self.child_reference)
        .bind(&self.child_ethnicity)
        .bind(&self.child_first_language)
        .bind(&self.child_disability)
        .bind(&self.carers)
        .bind(&self.household_members)
        .bind(&self.other_children)
        .bind(&self.professionals_involved)
        .bind(&self.concern_description)
        .bind(&self.concern_onset)
        .bind(&self.child_disclosed)
        .bind(&self.referrer_observations)
        .bind(&self.primary_category)
        .bind(&self.additional_categories)
        .bind(&self.presenting_evidence)
        .bind(&self.immediate_danger)
        .bind(&self.child_whereabouts)
        .bind(&self.who_with_child)
        .bind(&self.alleged_person_in_contact)
        .bind(&self.other_children_at_risk)
        .bind(&self.consent_sought)
        .bind(&self.consent_status)
        .bind(&self.sharing_basis_without_consent)
        .bind(&self.family_aware)
        .bind(&self.unsafe_to_inform_reason)
        .bind(&self.agencies_contacted)
        .bind(&self.strategy_discussion_held)
        .bind(&self.previous_safeguarding_history)
        .bind(&self.requested_action)
        .bind(&self.referrer_declaration)
        .bind(&self.notes)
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
            "UPDATE child_safeguarding_referrals SET patient_id = $2, clinician_id = $3, \
            referrer_organisation = $4, referred_at = $5, relationship_to_child = $6, \
            child_age = $7, child_setting = $8, child_reference = $9, child_ethnicity = \
            $10, child_first_language = $11, child_disability = $12, carers = $13, \
            household_members = $14, other_children = $15, professionals_involved = $16, \
            concern_description = $17, concern_onset = $18, child_disclosed = $19, \
            referrer_observations = $20, primary_category = $21, additional_categories = \
            $22, presenting_evidence = $23, immediate_danger = $24, child_whereabouts = \
            $25, who_with_child = $26, alleged_person_in_contact = $27, \
            other_children_at_risk = $28, consent_sought = $29, consent_status = $30, \
            sharing_basis_without_consent = $31, family_aware = $32, \
            unsafe_to_inform_reason = $33, agencies_contacted = $34, \
            strategy_discussion_held = $35, previous_safeguarding_history = $36, \
            requested_action = $37, referrer_declaration = $38, notes = $39, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($40::timestamptz IS NULL OR updated_at = $40) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.referrer_organisation)
        .bind(self.referred_at)
        .bind(&self.relationship_to_child)
        .bind(self.child_age)
        .bind(&self.child_setting)
        .bind(&self.child_reference)
        .bind(&self.child_ethnicity)
        .bind(&self.child_first_language)
        .bind(&self.child_disability)
        .bind(&self.carers)
        .bind(&self.household_members)
        .bind(&self.other_children)
        .bind(&self.professionals_involved)
        .bind(&self.concern_description)
        .bind(&self.concern_onset)
        .bind(&self.child_disclosed)
        .bind(&self.referrer_observations)
        .bind(&self.primary_category)
        .bind(&self.additional_categories)
        .bind(&self.presenting_evidence)
        .bind(&self.immediate_danger)
        .bind(&self.child_whereabouts)
        .bind(&self.who_with_child)
        .bind(&self.alleged_person_in_contact)
        .bind(&self.other_children_at_risk)
        .bind(&self.consent_sought)
        .bind(&self.consent_status)
        .bind(&self.sharing_basis_without_consent)
        .bind(&self.family_aware)
        .bind(&self.unsafe_to_inform_reason)
        .bind(&self.agencies_contacted)
        .bind(&self.strategy_discussion_held)
        .bind(&self.previous_safeguarding_history)
        .bind(&self.requested_action)
        .bind(&self.referrer_declaration)
        .bind(&self.notes)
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
    pub referrer_organisation: PatchValue<String>,
    #[serde(default)]
    pub referred_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub relationship_to_child: PatchValue<String>,
    #[serde(default)]
    pub child_age: PatchNullable<f64>,
    #[serde(default)]
    pub child_setting: PatchValue<String>,
    #[serde(default)]
    pub child_reference: PatchValue<String>,
    #[serde(default)]
    pub child_ethnicity: PatchValue<String>,
    #[serde(default)]
    pub child_first_language: PatchValue<String>,
    #[serde(default)]
    pub child_disability: PatchValue<String>,
    #[serde(default)]
    pub carers: PatchValue<String>,
    #[serde(default)]
    pub household_members: PatchValue<String>,
    #[serde(default)]
    pub other_children: PatchValue<String>,
    #[serde(default)]
    pub professionals_involved: PatchValue<String>,
    #[serde(default)]
    pub concern_description: PatchValue<String>,
    #[serde(default)]
    pub concern_onset: PatchValue<String>,
    #[serde(default)]
    pub child_disclosed: PatchValue<String>,
    #[serde(default)]
    pub referrer_observations: PatchValue<String>,
    #[serde(default)]
    pub primary_category: PatchValue<String>,
    #[serde(default)]
    pub additional_categories: PatchValue<String>,
    #[serde(default)]
    pub presenting_evidence: PatchValue<String>,
    #[serde(default)]
    pub immediate_danger: PatchValue<String>,
    #[serde(default)]
    pub child_whereabouts: PatchValue<String>,
    #[serde(default)]
    pub who_with_child: PatchValue<String>,
    #[serde(default)]
    pub alleged_person_in_contact: PatchValue<String>,
    #[serde(default)]
    pub other_children_at_risk: PatchValue<String>,
    #[serde(default)]
    pub consent_sought: PatchValue<String>,
    #[serde(default)]
    pub consent_status: PatchValue<String>,
    #[serde(default)]
    pub sharing_basis_without_consent: PatchValue<String>,
    #[serde(default)]
    pub family_aware: PatchValue<String>,
    #[serde(default)]
    pub unsafe_to_inform_reason: PatchValue<String>,
    #[serde(default)]
    pub agencies_contacted: PatchValue<String>,
    #[serde(default)]
    pub strategy_discussion_held: PatchValue<String>,
    #[serde(default)]
    pub previous_safeguarding_history: PatchValue<String>,
    #[serde(default)]
    pub requested_action: PatchValue<String>,
    #[serde(default)]
    pub referrer_declaration: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            referrer_organisation: self.referrer_organisation.apply(current.referrer_organisation),
            referred_at: self.referred_at.apply(current.referred_at),
            relationship_to_child: self.relationship_to_child.apply(current.relationship_to_child),
            child_age: self.child_age.apply(current.child_age),
            child_setting: self.child_setting.apply(current.child_setting),
            child_reference: self.child_reference.apply(current.child_reference),
            child_ethnicity: self.child_ethnicity.apply(current.child_ethnicity),
            child_first_language: self.child_first_language.apply(current.child_first_language),
            child_disability: self.child_disability.apply(current.child_disability),
            carers: self.carers.apply(current.carers),
            household_members: self.household_members.apply(current.household_members),
            other_children: self.other_children.apply(current.other_children),
            professionals_involved: self.professionals_involved.apply(current.professionals_involved),
            concern_description: self.concern_description.apply(current.concern_description),
            concern_onset: self.concern_onset.apply(current.concern_onset),
            child_disclosed: self.child_disclosed.apply(current.child_disclosed),
            referrer_observations: self.referrer_observations.apply(current.referrer_observations),
            primary_category: self.primary_category.apply(current.primary_category),
            additional_categories: self.additional_categories.apply(current.additional_categories),
            presenting_evidence: self.presenting_evidence.apply(current.presenting_evidence),
            immediate_danger: self.immediate_danger.apply(current.immediate_danger),
            child_whereabouts: self.child_whereabouts.apply(current.child_whereabouts),
            who_with_child: self.who_with_child.apply(current.who_with_child),
            alleged_person_in_contact: self.alleged_person_in_contact.apply(current.alleged_person_in_contact),
            other_children_at_risk: self.other_children_at_risk.apply(current.other_children_at_risk),
            consent_sought: self.consent_sought.apply(current.consent_sought),
            consent_status: self.consent_status.apply(current.consent_status),
            sharing_basis_without_consent: self.sharing_basis_without_consent.apply(current.sharing_basis_without_consent),
            family_aware: self.family_aware.apply(current.family_aware),
            unsafe_to_inform_reason: self.unsafe_to_inform_reason.apply(current.unsafe_to_inform_reason),
            agencies_contacted: self.agencies_contacted.apply(current.agencies_contacted),
            strategy_discussion_held: self.strategy_discussion_held.apply(current.strategy_discussion_held),
            previous_safeguarding_history: self.previous_safeguarding_history.apply(current.previous_safeguarding_history),
            requested_action: self.requested_action.apply(current.requested_action),
            referrer_declaration: self.referrer_declaration.apply(current.referrer_declaration),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/child-safeguarding-referral/child_safeguarding_referrals/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
