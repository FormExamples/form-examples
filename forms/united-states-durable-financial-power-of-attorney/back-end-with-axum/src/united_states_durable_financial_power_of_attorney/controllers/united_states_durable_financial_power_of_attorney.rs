#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_states_durable_financial_power_of_attorneys::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub principal_id: Uuid,
    pub agent_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub principal_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    pub state: String,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub principal_address: Option<String>,
    #[serde(default)]
    pub capacity_confirmed: Option<String>,
    #[serde(default)]
    pub durable_statement: Option<String>,
    #[serde(default)]
    pub effectiveness: Option<String>,
    #[serde(default)]
    pub springing_trigger: Option<String>,
    #[serde(default)]
    pub statutory_notice_included: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub agent_name: Option<String>,
    #[serde(default)]
    pub agent_relationship: Option<String>,
    #[serde(default)]
    pub agent_is_adult: Option<String>,
    #[serde(default)]
    pub agent_signed_acknowledgment: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub successor_agent_name: Option<String>,
    #[serde(default)]
    pub co_agents_mode: Option<String>,
    #[serde(default)]
    pub compensation: Option<String>,
    #[serde(default)]
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub compensation_amount: Option<f64>,
    #[serde(default)]
    pub grant_banking: Option<String>,
    #[serde(default)]
    pub grant_real_estate: Option<String>,
    #[serde(default)]
    pub grant_investments: Option<String>,
    #[serde(default)]
    pub grant_business: Option<String>,
    #[serde(default)]
    pub grant_insurance: Option<String>,
    #[serde(default)]
    pub grant_tax_matters: Option<String>,
    #[serde(default)]
    pub grant_benefits: Option<String>,
    #[serde(default)]
    pub grant_retirement: Option<String>,
    #[serde(default)]
    pub grant_claims: Option<String>,
    #[serde(default)]
    pub grant_personal_property: Option<String>,
    #[serde(default)]
    pub hot_create_trust: Option<String>,
    #[serde(default)]
    pub hot_gift: Option<String>,
    #[serde(default)]
    pub hot_survivorship: Option<String>,
    #[serde(default)]
    pub hot_beneficiary: Option<String>,
    #[serde(default)]
    pub hot_delegate: Option<String>,
    #[serde(default)]
    pub hot_annuity_waiver: Option<String>,
    #[serde(default)]
    pub hot_disclaim: Option<String>,
    #[serde(default)]
    pub hot_powers_initialed: Option<String>,
    #[serde(default)]
    pub gift_limit_type: Option<String>,
    #[serde(default)]
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub gift_limit_amount: Option<f64>,
    #[serde(default)]
    pub self_gifting_allowed: Option<String>,
    #[serde(default)]
    pub notary_arranged: Option<String>,
    #[serde(default)]
    pub witness_count: Option<i32>,
    #[serde(default)]
    pub witness_is_agent: Option<String>,
    #[serde(default)]
    pub used_for_real_estate: Option<String>,
    #[serde(default)]
    pub bank_form_completed: Option<String>,
    #[serde(default)]
    pub form2848_status: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_states_durable_financial_power_of_attorneys \
            (principal_id, agent_id, principal_name, date_of_birth, state, \
            principal_address, capacity_confirmed, durable_statement, effectiveness, \
            springing_trigger, statutory_notice_included, agent_name, \
            agent_relationship, agent_is_adult, agent_signed_acknowledgment, \
            successor_agent_name, co_agents_mode, compensation, compensation_amount, \
            grant_banking, grant_real_estate, grant_investments, grant_business, \
            grant_insurance, grant_tax_matters, grant_benefits, grant_retirement, \
            grant_claims, grant_personal_property, hot_create_trust, hot_gift, \
            hot_survivorship, hot_beneficiary, hot_delegate, hot_annuity_waiver, \
            hot_disclaim, hot_powers_initialed, gift_limit_type, gift_limit_amount, \
            self_gifting_allowed, notary_arranged, witness_count, witness_is_agent, \
            used_for_real_estate, bank_form_completed, form2848_status) VALUES ($1, $2, \
            $3, $4, $5, COALESCE($6, ''), COALESCE($7, ''), COALESCE($8, ''), \
            COALESCE($9, ''), COALESCE($10, ''), COALESCE($11, ''), COALESCE($12, ''), \
            COALESCE($13, ''), COALESCE($14, ''), COALESCE($15, ''), COALESCE($16, ''), \
            COALESCE($17, ''), COALESCE($18, ''), $19, COALESCE($20, ''), COALESCE($21, \
            ''), COALESCE($22, ''), COALESCE($23, ''), COALESCE($24, ''), COALESCE($25, \
            ''), COALESCE($26, ''), COALESCE($27, ''), COALESCE($28, ''), COALESCE($29, \
            ''), COALESCE($30, ''), COALESCE($31, ''), COALESCE($32, ''), COALESCE($33, \
            ''), COALESCE($34, ''), COALESCE($35, ''), COALESCE($36, ''), COALESCE($37, \
            ''), COALESCE($38, ''), $39, COALESCE($40, ''), COALESCE($41, ''), $42, \
            COALESCE($43, ''), COALESCE($44, ''), COALESCE($45, ''), COALESCE($46, '')) \
            RETURNING *",
        )
        .bind(self.principal_id)
        .bind(self.agent_id)
        .bind(&self.principal_name)
        .bind(self.date_of_birth)
        .bind(&self.state)
        .bind(&self.principal_address)
        .bind(&self.capacity_confirmed)
        .bind(&self.durable_statement)
        .bind(&self.effectiveness)
        .bind(&self.springing_trigger)
        .bind(&self.statutory_notice_included)
        .bind(&self.agent_name)
        .bind(&self.agent_relationship)
        .bind(&self.agent_is_adult)
        .bind(&self.agent_signed_acknowledgment)
        .bind(&self.successor_agent_name)
        .bind(&self.co_agents_mode)
        .bind(&self.compensation)
        .bind(self.compensation_amount)
        .bind(&self.grant_banking)
        .bind(&self.grant_real_estate)
        .bind(&self.grant_investments)
        .bind(&self.grant_business)
        .bind(&self.grant_insurance)
        .bind(&self.grant_tax_matters)
        .bind(&self.grant_benefits)
        .bind(&self.grant_retirement)
        .bind(&self.grant_claims)
        .bind(&self.grant_personal_property)
        .bind(&self.hot_create_trust)
        .bind(&self.hot_gift)
        .bind(&self.hot_survivorship)
        .bind(&self.hot_beneficiary)
        .bind(&self.hot_delegate)
        .bind(&self.hot_annuity_waiver)
        .bind(&self.hot_disclaim)
        .bind(&self.hot_powers_initialed)
        .bind(&self.gift_limit_type)
        .bind(self.gift_limit_amount)
        .bind(&self.self_gifting_allowed)
        .bind(&self.notary_arranged)
        .bind(self.witness_count)
        .bind(&self.witness_is_agent)
        .bind(&self.used_for_real_estate)
        .bind(&self.bank_form_completed)
        .bind(&self.form2848_status)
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
            "UPDATE united_states_durable_financial_power_of_attorneys SET principal_id = \
            $2, agent_id = $3, principal_name = $4, date_of_birth = $5, state = $6, \
            principal_address = COALESCE($7, principal_address), capacity_confirmed = \
            COALESCE($8, capacity_confirmed), durable_statement = COALESCE($9, \
            durable_statement), effectiveness = COALESCE($10, effectiveness), \
            springing_trigger = COALESCE($11, springing_trigger), \
            statutory_notice_included = COALESCE($12, statutory_notice_included), \
            agent_name = COALESCE($13, agent_name), agent_relationship = COALESCE($14, \
            agent_relationship), agent_is_adult = COALESCE($15, agent_is_adult), \
            agent_signed_acknowledgment = COALESCE($16, agent_signed_acknowledgment), \
            successor_agent_name = COALESCE($17, successor_agent_name), co_agents_mode = \
            COALESCE($18, co_agents_mode), compensation = COALESCE($19, compensation), \
            compensation_amount = $20, grant_banking = COALESCE($21, grant_banking), \
            grant_real_estate = COALESCE($22, grant_real_estate), grant_investments = \
            COALESCE($23, grant_investments), grant_business = COALESCE($24, \
            grant_business), grant_insurance = COALESCE($25, grant_insurance), \
            grant_tax_matters = COALESCE($26, grant_tax_matters), grant_benefits = \
            COALESCE($27, grant_benefits), grant_retirement = COALESCE($28, \
            grant_retirement), grant_claims = COALESCE($29, grant_claims), \
            grant_personal_property = COALESCE($30, grant_personal_property), \
            hot_create_trust = COALESCE($31, hot_create_trust), hot_gift = COALESCE($32, \
            hot_gift), hot_survivorship = COALESCE($33, hot_survivorship), \
            hot_beneficiary = COALESCE($34, hot_beneficiary), hot_delegate = \
            COALESCE($35, hot_delegate), hot_annuity_waiver = COALESCE($36, \
            hot_annuity_waiver), hot_disclaim = COALESCE($37, hot_disclaim), \
            hot_powers_initialed = COALESCE($38, hot_powers_initialed), gift_limit_type \
            = COALESCE($39, gift_limit_type), gift_limit_amount = $40, \
            self_gifting_allowed = COALESCE($41, self_gifting_allowed), notary_arranged \
            = COALESCE($42, notary_arranged), witness_count = $43, witness_is_agent = \
            COALESCE($44, witness_is_agent), used_for_real_estate = COALESCE($45, \
            used_for_real_estate), bank_form_completed = COALESCE($46, \
            bank_form_completed), form2848_status = COALESCE($47, form2848_status), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($48::timestamptz IS NULL OR updated_at = $48) RETURNING *",
        )
        .bind(id)
        .bind(self.principal_id)
        .bind(self.agent_id)
        .bind(&self.principal_name)
        .bind(self.date_of_birth)
        .bind(&self.state)
        .bind(&self.principal_address)
        .bind(&self.capacity_confirmed)
        .bind(&self.durable_statement)
        .bind(&self.effectiveness)
        .bind(&self.springing_trigger)
        .bind(&self.statutory_notice_included)
        .bind(&self.agent_name)
        .bind(&self.agent_relationship)
        .bind(&self.agent_is_adult)
        .bind(&self.agent_signed_acknowledgment)
        .bind(&self.successor_agent_name)
        .bind(&self.co_agents_mode)
        .bind(&self.compensation)
        .bind(self.compensation_amount)
        .bind(&self.grant_banking)
        .bind(&self.grant_real_estate)
        .bind(&self.grant_investments)
        .bind(&self.grant_business)
        .bind(&self.grant_insurance)
        .bind(&self.grant_tax_matters)
        .bind(&self.grant_benefits)
        .bind(&self.grant_retirement)
        .bind(&self.grant_claims)
        .bind(&self.grant_personal_property)
        .bind(&self.hot_create_trust)
        .bind(&self.hot_gift)
        .bind(&self.hot_survivorship)
        .bind(&self.hot_beneficiary)
        .bind(&self.hot_delegate)
        .bind(&self.hot_annuity_waiver)
        .bind(&self.hot_disclaim)
        .bind(&self.hot_powers_initialed)
        .bind(&self.gift_limit_type)
        .bind(self.gift_limit_amount)
        .bind(&self.self_gifting_allowed)
        .bind(&self.notary_arranged)
        .bind(self.witness_count)
        .bind(&self.witness_is_agent)
        .bind(&self.used_for_real_estate)
        .bind(&self.bank_form_completed)
        .bind(&self.form2848_status)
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
    pub principal_id: PatchValue<Uuid>,
    #[serde(default)]
    pub agent_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub principal_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub state: PatchValue<String>,
    #[serde(default)]
    pub principal_address: PatchValue<String>,
    #[serde(default)]
    pub capacity_confirmed: PatchValue<String>,
    #[serde(default)]
    pub durable_statement: PatchValue<String>,
    #[serde(default)]
    pub effectiveness: PatchValue<String>,
    #[serde(default)]
    pub springing_trigger: PatchValue<String>,
    #[serde(default)]
    pub statutory_notice_included: PatchValue<String>,
    #[serde(default)]
    pub agent_name: PatchValue<String>,
    #[serde(default)]
    pub agent_relationship: PatchValue<String>,
    #[serde(default)]
    pub agent_is_adult: PatchValue<String>,
    #[serde(default)]
    pub agent_signed_acknowledgment: PatchValue<String>,
    #[serde(default)]
    pub successor_agent_name: PatchValue<String>,
    #[serde(default)]
    pub co_agents_mode: PatchValue<String>,
    #[serde(default)]
    pub compensation: PatchValue<String>,
    #[serde(default)]
    pub compensation_amount: PatchNullable<f64>,
    #[serde(default)]
    pub grant_banking: PatchValue<String>,
    #[serde(default)]
    pub grant_real_estate: PatchValue<String>,
    #[serde(default)]
    pub grant_investments: PatchValue<String>,
    #[serde(default)]
    pub grant_business: PatchValue<String>,
    #[serde(default)]
    pub grant_insurance: PatchValue<String>,
    #[serde(default)]
    pub grant_tax_matters: PatchValue<String>,
    #[serde(default)]
    pub grant_benefits: PatchValue<String>,
    #[serde(default)]
    pub grant_retirement: PatchValue<String>,
    #[serde(default)]
    pub grant_claims: PatchValue<String>,
    #[serde(default)]
    pub grant_personal_property: PatchValue<String>,
    #[serde(default)]
    pub hot_create_trust: PatchValue<String>,
    #[serde(default)]
    pub hot_gift: PatchValue<String>,
    #[serde(default)]
    pub hot_survivorship: PatchValue<String>,
    #[serde(default)]
    pub hot_beneficiary: PatchValue<String>,
    #[serde(default)]
    pub hot_delegate: PatchValue<String>,
    #[serde(default)]
    pub hot_annuity_waiver: PatchValue<String>,
    #[serde(default)]
    pub hot_disclaim: PatchValue<String>,
    #[serde(default)]
    pub hot_powers_initialed: PatchValue<String>,
    #[serde(default)]
    pub gift_limit_type: PatchValue<String>,
    #[serde(default)]
    pub gift_limit_amount: PatchNullable<f64>,
    #[serde(default)]
    pub self_gifting_allowed: PatchValue<String>,
    #[serde(default)]
    pub notary_arranged: PatchValue<String>,
    #[serde(default)]
    pub witness_count: PatchNullable<i32>,
    #[serde(default)]
    pub witness_is_agent: PatchValue<String>,
    #[serde(default)]
    pub used_for_real_estate: PatchValue<String>,
    #[serde(default)]
    pub bank_form_completed: PatchValue<String>,
    #[serde(default)]
    pub form2848_status: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            principal_id: self.principal_id.apply(current.principal_id),
            agent_id: self.agent_id.apply(current.agent_id),
            principal_name: self.principal_name.apply(current.principal_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            state: self.state.apply(current.state),
            principal_address: Some(self.principal_address.apply(current.principal_address)),
            capacity_confirmed: Some(self.capacity_confirmed.apply(current.capacity_confirmed)),
            durable_statement: Some(self.durable_statement.apply(current.durable_statement)),
            effectiveness: Some(self.effectiveness.apply(current.effectiveness)),
            springing_trigger: Some(self.springing_trigger.apply(current.springing_trigger)),
            statutory_notice_included: Some(self.statutory_notice_included.apply(current.statutory_notice_included)),
            agent_name: Some(self.agent_name.apply(current.agent_name)),
            agent_relationship: Some(self.agent_relationship.apply(current.agent_relationship)),
            agent_is_adult: Some(self.agent_is_adult.apply(current.agent_is_adult)),
            agent_signed_acknowledgment: Some(self.agent_signed_acknowledgment.apply(current.agent_signed_acknowledgment)),
            successor_agent_name: Some(self.successor_agent_name.apply(current.successor_agent_name)),
            co_agents_mode: Some(self.co_agents_mode.apply(current.co_agents_mode)),
            compensation: Some(self.compensation.apply(current.compensation)),
            compensation_amount: self.compensation_amount.apply(current.compensation_amount),
            grant_banking: Some(self.grant_banking.apply(current.grant_banking)),
            grant_real_estate: Some(self.grant_real_estate.apply(current.grant_real_estate)),
            grant_investments: Some(self.grant_investments.apply(current.grant_investments)),
            grant_business: Some(self.grant_business.apply(current.grant_business)),
            grant_insurance: Some(self.grant_insurance.apply(current.grant_insurance)),
            grant_tax_matters: Some(self.grant_tax_matters.apply(current.grant_tax_matters)),
            grant_benefits: Some(self.grant_benefits.apply(current.grant_benefits)),
            grant_retirement: Some(self.grant_retirement.apply(current.grant_retirement)),
            grant_claims: Some(self.grant_claims.apply(current.grant_claims)),
            grant_personal_property: Some(self.grant_personal_property.apply(current.grant_personal_property)),
            hot_create_trust: Some(self.hot_create_trust.apply(current.hot_create_trust)),
            hot_gift: Some(self.hot_gift.apply(current.hot_gift)),
            hot_survivorship: Some(self.hot_survivorship.apply(current.hot_survivorship)),
            hot_beneficiary: Some(self.hot_beneficiary.apply(current.hot_beneficiary)),
            hot_delegate: Some(self.hot_delegate.apply(current.hot_delegate)),
            hot_annuity_waiver: Some(self.hot_annuity_waiver.apply(current.hot_annuity_waiver)),
            hot_disclaim: Some(self.hot_disclaim.apply(current.hot_disclaim)),
            hot_powers_initialed: Some(self.hot_powers_initialed.apply(current.hot_powers_initialed)),
            gift_limit_type: Some(self.gift_limit_type.apply(current.gift_limit_type)),
            gift_limit_amount: self.gift_limit_amount.apply(current.gift_limit_amount),
            self_gifting_allowed: Some(self.self_gifting_allowed.apply(current.self_gifting_allowed)),
            notary_arranged: Some(self.notary_arranged.apply(current.notary_arranged)),
            witness_count: self.witness_count.apply(current.witness_count),
            witness_is_agent: Some(self.witness_is_agent.apply(current.witness_is_agent)),
            used_for_real_estate: Some(self.used_for_real_estate.apply(current.used_for_real_estate)),
            bank_form_completed: Some(self.bank_form_completed.apply(current.bank_form_completed)),
            form2848_status: Some(self.form2848_status.apply(current.form2848_status)),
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
        .prefix("api/united-states-durable-financial-power-of-attorney/united_states_durable_financial_power_of_attorneys/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
