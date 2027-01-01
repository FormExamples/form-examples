//! Property tax exemption application module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::property_tax_exemption_applications::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Applicant id.
    pub applicant_id: Uuid,
    /// Assessor id.
    pub assessor_id: Option<Uuid>,
    /// Applicant name.
    #[validate(length(max = TEXT_MAX))]
    pub applicant_name: String,
    /// Date of birth.
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    /// Age on assessment date.
    pub age_on_assessment_date: Option<i32>,
    /// Mailing address.
    #[validate(length(max = TEXT_MAX))]
    pub mailing_address: String,
    /// State.
    pub state: String,
    /// County.
    #[validate(length(max = TEXT_MAX))]
    pub county: String,
    /// Parcel number.
    pub parcel_number: String,
    /// Property address.
    #[validate(length(max = TEXT_MAX))]
    pub property_address: String,
    /// Property type.
    pub property_type: String,
    /// Ownership type.
    pub ownership_type: String,
    /// Owner on assessment date.
    pub owner_on_assessment_date: String,
    /// Occupied as primary residence.
    pub occupied_as_primary_residence: String,
    /// Occupancy start date.
    #[validate(custom(function = "plausible_date"))]
    pub occupancy_start_date: Option<Date>,
    /// Other homestead claimed.
    pub other_homestead_claimed: String,
    /// Claim homestead.
    pub claim_homestead: String,
    /// Claim senior.
    pub claim_senior: String,
    /// Claim disability.
    pub claim_disability: String,
    /// Claim veteran.
    pub claim_veteran: String,
    /// Claim circuit breaker.
    pub claim_circuit_breaker: String,
    /// Veteran disability percent.
    pub veteran_disability_percent: Option<i32>,
    /// Household income dollars.
    pub household_income_dollars: Option<i32>,
    /// Income tax year.
    pub income_tax_year: Option<i32>,
    /// Assessment year.
    pub assessment_year: Option<i32>,
    /// Filing date.
    #[validate(custom(function = "plausible_date"))]
    pub filing_date: Option<Date>,
    /// Application type.
    pub application_type: String,
    /// Proof of ownership.
    pub proof_of_ownership: String,
    /// Proof of residency.
    pub proof_of_residency: String,
    /// Proof of age.
    pub proof_of_age: String,
    /// Proof of income.
    pub proof_of_income: String,
    /// Proof of disability.
    pub proof_of_disability: String,
    /// Appeal requested.
    pub appeal_requested: String,
    /// Notice of value date.
    #[validate(custom(function = "plausible_date"))]
    pub notice_of_value_date: Option<Date>,
    /// Appeal filed.
    pub appeal_filed: String,
    /// Penalty acknowledged.
    pub penalty_acknowledged: String,
    /// Signed by applicant.
    pub signed_by_applicant: String,
    /// Signature date.
    #[validate(custom(function = "plausible_date"))]
    pub signature_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO property_tax_exemption_applications (applicant_id, assessor_id, \
            applicant_name, date_of_birth, age_on_assessment_date, mailing_address, \
            state, county, parcel_number, property_address, property_type, \
            ownership_type, owner_on_assessment_date, occupied_as_primary_residence, \
            occupancy_start_date, other_homestead_claimed, claim_homestead, \
            claim_senior, claim_disability, claim_veteran, claim_circuit_breaker, \
            veteran_disability_percent, household_income_dollars, income_tax_year, \
            assessment_year, filing_date, application_type, proof_of_ownership, \
            proof_of_residency, proof_of_age, proof_of_income, proof_of_disability, \
            appeal_requested, notice_of_value_date, appeal_filed, penalty_acknowledged, \
            signed_by_applicant, signature_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, \
            $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38) \
            RETURNING *",
        )
        .bind(self.applicant_id)
        .bind(self.assessor_id)
        .bind(&self.applicant_name)
        .bind(self.date_of_birth)
        .bind(self.age_on_assessment_date)
        .bind(&self.mailing_address)
        .bind(&self.state)
        .bind(&self.county)
        .bind(&self.parcel_number)
        .bind(&self.property_address)
        .bind(&self.property_type)
        .bind(&self.ownership_type)
        .bind(&self.owner_on_assessment_date)
        .bind(&self.occupied_as_primary_residence)
        .bind(self.occupancy_start_date)
        .bind(&self.other_homestead_claimed)
        .bind(&self.claim_homestead)
        .bind(&self.claim_senior)
        .bind(&self.claim_disability)
        .bind(&self.claim_veteran)
        .bind(&self.claim_circuit_breaker)
        .bind(self.veteran_disability_percent)
        .bind(self.household_income_dollars)
        .bind(self.income_tax_year)
        .bind(self.assessment_year)
        .bind(self.filing_date)
        .bind(&self.application_type)
        .bind(&self.proof_of_ownership)
        .bind(&self.proof_of_residency)
        .bind(&self.proof_of_age)
        .bind(&self.proof_of_income)
        .bind(&self.proof_of_disability)
        .bind(&self.appeal_requested)
        .bind(self.notice_of_value_date)
        .bind(&self.appeal_filed)
        .bind(&self.penalty_acknowledged)
        .bind(&self.signed_by_applicant)
        .bind(self.signature_date)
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
            "UPDATE property_tax_exemption_applications SET applicant_id = $2, \
            assessor_id = $3, applicant_name = $4, date_of_birth = $5, \
            age_on_assessment_date = $6, mailing_address = $7, state = $8, county = $9, \
            parcel_number = $10, property_address = $11, property_type = $12, \
            ownership_type = $13, owner_on_assessment_date = $14, \
            occupied_as_primary_residence = $15, occupancy_start_date = $16, \
            other_homestead_claimed = $17, claim_homestead = $18, claim_senior = $19, \
            claim_disability = $20, claim_veteran = $21, claim_circuit_breaker = $22, \
            veteran_disability_percent = $23, household_income_dollars = $24, \
            income_tax_year = $25, assessment_year = $26, filing_date = $27, \
            application_type = $28, proof_of_ownership = $29, proof_of_residency = $30, \
            proof_of_age = $31, proof_of_income = $32, proof_of_disability = $33, \
            appeal_requested = $34, notice_of_value_date = $35, appeal_filed = $36, \
            penalty_acknowledged = $37, signed_by_applicant = $38, signature_date = $39, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($40::timestamptz IS NULL OR updated_at = $40) RETURNING *",
        )
        .bind(id)
        .bind(self.applicant_id)
        .bind(self.assessor_id)
        .bind(&self.applicant_name)
        .bind(self.date_of_birth)
        .bind(self.age_on_assessment_date)
        .bind(&self.mailing_address)
        .bind(&self.state)
        .bind(&self.county)
        .bind(&self.parcel_number)
        .bind(&self.property_address)
        .bind(&self.property_type)
        .bind(&self.ownership_type)
        .bind(&self.owner_on_assessment_date)
        .bind(&self.occupied_as_primary_residence)
        .bind(self.occupancy_start_date)
        .bind(&self.other_homestead_claimed)
        .bind(&self.claim_homestead)
        .bind(&self.claim_senior)
        .bind(&self.claim_disability)
        .bind(&self.claim_veteran)
        .bind(&self.claim_circuit_breaker)
        .bind(self.veteran_disability_percent)
        .bind(self.household_income_dollars)
        .bind(self.income_tax_year)
        .bind(self.assessment_year)
        .bind(self.filing_date)
        .bind(&self.application_type)
        .bind(&self.proof_of_ownership)
        .bind(&self.proof_of_residency)
        .bind(&self.proof_of_age)
        .bind(&self.proof_of_income)
        .bind(&self.proof_of_disability)
        .bind(&self.appeal_requested)
        .bind(self.notice_of_value_date)
        .bind(&self.appeal_filed)
        .bind(&self.penalty_acknowledged)
        .bind(&self.signed_by_applicant)
        .bind(self.signature_date)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub applicant_id: PatchValue<Uuid>,
    #[serde(default)]
    pub assessor_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub applicant_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub age_on_assessment_date: PatchNullable<i32>,
    #[serde(default)]
    pub mailing_address: PatchValue<String>,
    #[serde(default)]
    pub state: PatchValue<String>,
    #[serde(default)]
    pub county: PatchValue<String>,
    #[serde(default)]
    pub parcel_number: PatchValue<String>,
    #[serde(default)]
    pub property_address: PatchValue<String>,
    #[serde(default)]
    pub property_type: PatchValue<String>,
    #[serde(default)]
    pub ownership_type: PatchValue<String>,
    #[serde(default)]
    pub owner_on_assessment_date: PatchValue<String>,
    #[serde(default)]
    pub occupied_as_primary_residence: PatchValue<String>,
    #[serde(default)]
    pub occupancy_start_date: PatchNullable<Date>,
    #[serde(default)]
    pub other_homestead_claimed: PatchValue<String>,
    #[serde(default)]
    pub claim_homestead: PatchValue<String>,
    #[serde(default)]
    pub claim_senior: PatchValue<String>,
    #[serde(default)]
    pub claim_disability: PatchValue<String>,
    #[serde(default)]
    pub claim_veteran: PatchValue<String>,
    #[serde(default)]
    pub claim_circuit_breaker: PatchValue<String>,
    #[serde(default)]
    pub veteran_disability_percent: PatchNullable<i32>,
    #[serde(default)]
    pub household_income_dollars: PatchNullable<i32>,
    #[serde(default)]
    pub income_tax_year: PatchNullable<i32>,
    #[serde(default)]
    pub assessment_year: PatchNullable<i32>,
    #[serde(default)]
    pub filing_date: PatchNullable<Date>,
    #[serde(default)]
    pub application_type: PatchValue<String>,
    #[serde(default)]
    pub proof_of_ownership: PatchValue<String>,
    #[serde(default)]
    pub proof_of_residency: PatchValue<String>,
    #[serde(default)]
    pub proof_of_age: PatchValue<String>,
    #[serde(default)]
    pub proof_of_income: PatchValue<String>,
    #[serde(default)]
    pub proof_of_disability: PatchValue<String>,
    #[serde(default)]
    pub appeal_requested: PatchValue<String>,
    #[serde(default)]
    pub notice_of_value_date: PatchNullable<Date>,
    #[serde(default)]
    pub appeal_filed: PatchValue<String>,
    #[serde(default)]
    pub penalty_acknowledged: PatchValue<String>,
    #[serde(default)]
    pub signed_by_applicant: PatchValue<String>,
    #[serde(default)]
    pub signature_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            applicant_id: self.applicant_id.apply(current.applicant_id),
            assessor_id: self.assessor_id.apply(current.assessor_id),
            applicant_name: self.applicant_name.apply(current.applicant_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            age_on_assessment_date: self.age_on_assessment_date.apply(current.age_on_assessment_date),
            mailing_address: self.mailing_address.apply(current.mailing_address),
            state: self.state.apply(current.state),
            county: self.county.apply(current.county),
            parcel_number: self.parcel_number.apply(current.parcel_number),
            property_address: self.property_address.apply(current.property_address),
            property_type: self.property_type.apply(current.property_type),
            ownership_type: self.ownership_type.apply(current.ownership_type),
            owner_on_assessment_date: self.owner_on_assessment_date.apply(current.owner_on_assessment_date),
            occupied_as_primary_residence: self.occupied_as_primary_residence.apply(current.occupied_as_primary_residence),
            occupancy_start_date: self.occupancy_start_date.apply(current.occupancy_start_date),
            other_homestead_claimed: self.other_homestead_claimed.apply(current.other_homestead_claimed),
            claim_homestead: self.claim_homestead.apply(current.claim_homestead),
            claim_senior: self.claim_senior.apply(current.claim_senior),
            claim_disability: self.claim_disability.apply(current.claim_disability),
            claim_veteran: self.claim_veteran.apply(current.claim_veteran),
            claim_circuit_breaker: self.claim_circuit_breaker.apply(current.claim_circuit_breaker),
            veteran_disability_percent: self.veteran_disability_percent.apply(current.veteran_disability_percent),
            household_income_dollars: self.household_income_dollars.apply(current.household_income_dollars),
            income_tax_year: self.income_tax_year.apply(current.income_tax_year),
            assessment_year: self.assessment_year.apply(current.assessment_year),
            filing_date: self.filing_date.apply(current.filing_date),
            application_type: self.application_type.apply(current.application_type),
            proof_of_ownership: self.proof_of_ownership.apply(current.proof_of_ownership),
            proof_of_residency: self.proof_of_residency.apply(current.proof_of_residency),
            proof_of_age: self.proof_of_age.apply(current.proof_of_age),
            proof_of_income: self.proof_of_income.apply(current.proof_of_income),
            proof_of_disability: self.proof_of_disability.apply(current.proof_of_disability),
            appeal_requested: self.appeal_requested.apply(current.appeal_requested),
            notice_of_value_date: self.notice_of_value_date.apply(current.notice_of_value_date),
            appeal_filed: self.appeal_filed.apply(current.appeal_filed),
            penalty_acknowledged: self.penalty_acknowledged.apply(current.penalty_acknowledged),
            signed_by_applicant: self.signed_by_applicant.apply(current.signed_by_applicant),
            signature_date: self.signature_date.apply(current.signature_date),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/united-states-property-tax-exemption-application/property_tax_exemption_applications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
