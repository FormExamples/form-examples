#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessments::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub status: String,
    pub given_name: String,
    pub family_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub address: String,
    pub postcode: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    pub nhs_number: String,
    pub phone: String,
    pub email: String,
    pub gp_name: String,
    pub gp_practice: String,
    #[validate(length(max = TEXT_MAX))]
    pub reason_for_statement: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_health_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_diagnoses: String,
    pub has_discussed_with_family: String,
    pub has_discussed_with_clinician: String,
    #[validate(length(max = TEXT_MAX))]
    pub discussion_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub personal_values: String,
    #[validate(length(max = TEXT_MAX))]
    pub quality_of_life_priorities: String,
    #[validate(length(max = TEXT_MAX))]
    pub religious_beliefs: String,
    #[validate(length(max = TEXT_MAX))]
    pub spiritual_needs: String,
    #[validate(length(max = TEXT_MAX))]
    pub cultural_considerations: String,
    #[validate(length(max = TEXT_MAX))]
    pub fears_and_concerns: String,
    #[validate(length(max = TEXT_MAX))]
    pub things_that_matter_most: String,
    #[validate(length(max = TEXT_MAX))]
    pub preferred_place_of_care: String,
    #[validate(length(max = TEXT_MAX))]
    pub preferred_place_of_death: String,
    #[validate(length(max = TEXT_MAX))]
    pub daily_routine_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub personal_care_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub food_and_drink_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub sleep_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub clothing_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub environment_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub pet_care_wishes: String,
    #[validate(length(max = TEXT_MAX))]
    pub pain_management_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub attitude_to_hospital_admission: String,
    #[validate(length(max = TEXT_MAX))]
    pub attitude_to_intensive_care: String,
    #[validate(length(max = TEXT_MAX))]
    pub attitude_to_artificial_nutrition: String,
    #[validate(length(max = TEXT_MAX))]
    pub attitude_to_artificial_hydration: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub complementary_therapy_preferences: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_treatment_wishes: String,
    pub preferred_language: String,
    #[validate(length(max = TEXT_MAX))]
    pub communication_aids: String,
    #[validate(length(max = TEXT_MAX))]
    pub how_to_share_information: String,
    #[validate(length(max = TEXT_MAX))]
    pub who_to_involve_in_decisions: String,
    #[validate(length(max = TEXT_MAX))]
    pub information_sharing_restrictions: String,
    #[validate(length(max = TEXT_MAX))]
    pub preferred_communication_style: String,
    pub primary_contact_name: String,
    pub primary_contact_relationship: String,
    pub primary_contact_phone: String,
    pub primary_contact_email: String,
    pub secondary_contact_name: String,
    pub secondary_contact_relationship: String,
    pub secondary_contact_phone: String,
    #[validate(length(max = TEXT_MAX))]
    pub people_who_should_visit: String,
    #[validate(length(max = TEXT_MAX))]
    pub people_who_should_not_visit: String,
    #[validate(length(max = TEXT_MAX))]
    pub support_network_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub financial_arrangements: String,
    #[validate(length(max = TEXT_MAX))]
    pub property_arrangements: String,
    #[validate(length(max = TEXT_MAX))]
    pub insurance_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub will_location: String,
    pub has_lasting_power_of_attorney: String,
    #[validate(length(max = TEXT_MAX))]
    pub lpa_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub funeral_wishes: String,
    pub burial_or_cremation: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_practical_matters: String,
    pub maker_signature_obtained: String,
    #[validate(custom(function = "plausible_date"))]
    pub maker_signature_date: Option<Date>,
    pub witness_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub witness_address: String,
    pub witness_signature_obtained: String,
    #[validate(custom(function = "plausible_date"))]
    pub witness_signature_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub review_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessments (patient_id, status, given_name, family_name, \
            address, postcode, date_of_birth, nhs_number, phone, email, gp_name, \
            gp_practice, reason_for_statement, current_health_status, current_diagnoses, \
            has_discussed_with_family, has_discussed_with_clinician, discussion_details, \
            personal_values, quality_of_life_priorities, religious_beliefs, \
            spiritual_needs, cultural_considerations, fears_and_concerns, \
            things_that_matter_most, preferred_place_of_care, preferred_place_of_death, \
            daily_routine_preferences, personal_care_preferences, \
            food_and_drink_preferences, sleep_preferences, clothing_preferences, \
            environment_preferences, pet_care_wishes, pain_management_preferences, \
            attitude_to_hospital_admission, attitude_to_intensive_care, \
            attitude_to_artificial_nutrition, attitude_to_artificial_hydration, \
            medication_preferences, complementary_therapy_preferences, \
            other_treatment_wishes, preferred_language, communication_aids, \
            how_to_share_information, who_to_involve_in_decisions, \
            information_sharing_restrictions, preferred_communication_style, \
            primary_contact_name, primary_contact_relationship, primary_contact_phone, \
            primary_contact_email, secondary_contact_name, \
            secondary_contact_relationship, secondary_contact_phone, \
            people_who_should_visit, people_who_should_not_visit, \
            support_network_details, financial_arrangements, property_arrangements, \
            insurance_details, will_location, has_lasting_power_of_attorney, \
            lpa_details, funeral_wishes, burial_or_cremation, other_practical_matters, \
            maker_signature_obtained, maker_signature_date, witness_name, \
            witness_address, witness_signature_obtained, witness_signature_date, \
            review_date, review_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, \
            $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, \
            $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, \
            $71, $72, $73, $74, $75) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.address)
        .bind(&self.postcode)
        .bind(self.date_of_birth)
        .bind(&self.nhs_number)
        .bind(&self.phone)
        .bind(&self.email)
        .bind(&self.gp_name)
        .bind(&self.gp_practice)
        .bind(&self.reason_for_statement)
        .bind(&self.current_health_status)
        .bind(&self.current_diagnoses)
        .bind(&self.has_discussed_with_family)
        .bind(&self.has_discussed_with_clinician)
        .bind(&self.discussion_details)
        .bind(&self.personal_values)
        .bind(&self.quality_of_life_priorities)
        .bind(&self.religious_beliefs)
        .bind(&self.spiritual_needs)
        .bind(&self.cultural_considerations)
        .bind(&self.fears_and_concerns)
        .bind(&self.things_that_matter_most)
        .bind(&self.preferred_place_of_care)
        .bind(&self.preferred_place_of_death)
        .bind(&self.daily_routine_preferences)
        .bind(&self.personal_care_preferences)
        .bind(&self.food_and_drink_preferences)
        .bind(&self.sleep_preferences)
        .bind(&self.clothing_preferences)
        .bind(&self.environment_preferences)
        .bind(&self.pet_care_wishes)
        .bind(&self.pain_management_preferences)
        .bind(&self.attitude_to_hospital_admission)
        .bind(&self.attitude_to_intensive_care)
        .bind(&self.attitude_to_artificial_nutrition)
        .bind(&self.attitude_to_artificial_hydration)
        .bind(&self.medication_preferences)
        .bind(&self.complementary_therapy_preferences)
        .bind(&self.other_treatment_wishes)
        .bind(&self.preferred_language)
        .bind(&self.communication_aids)
        .bind(&self.how_to_share_information)
        .bind(&self.who_to_involve_in_decisions)
        .bind(&self.information_sharing_restrictions)
        .bind(&self.preferred_communication_style)
        .bind(&self.primary_contact_name)
        .bind(&self.primary_contact_relationship)
        .bind(&self.primary_contact_phone)
        .bind(&self.primary_contact_email)
        .bind(&self.secondary_contact_name)
        .bind(&self.secondary_contact_relationship)
        .bind(&self.secondary_contact_phone)
        .bind(&self.people_who_should_visit)
        .bind(&self.people_who_should_not_visit)
        .bind(&self.support_network_details)
        .bind(&self.financial_arrangements)
        .bind(&self.property_arrangements)
        .bind(&self.insurance_details)
        .bind(&self.will_location)
        .bind(&self.has_lasting_power_of_attorney)
        .bind(&self.lpa_details)
        .bind(&self.funeral_wishes)
        .bind(&self.burial_or_cremation)
        .bind(&self.other_practical_matters)
        .bind(&self.maker_signature_obtained)
        .bind(self.maker_signature_date)
        .bind(&self.witness_name)
        .bind(&self.witness_address)
        .bind(&self.witness_signature_obtained)
        .bind(self.witness_signature_date)
        .bind(self.review_date)
        .bind(&self.review_notes)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE assessments SET patient_id = $2, status = $3, given_name = $4, \
            family_name = $5, address = $6, postcode = $7, date_of_birth = $8, \
            nhs_number = $9, phone = $10, email = $11, gp_name = $12, gp_practice = $13, \
            reason_for_statement = $14, current_health_status = $15, current_diagnoses = \
            $16, has_discussed_with_family = $17, has_discussed_with_clinician = $18, \
            discussion_details = $19, personal_values = $20, quality_of_life_priorities \
            = $21, religious_beliefs = $22, spiritual_needs = $23, \
            cultural_considerations = $24, fears_and_concerns = $25, \
            things_that_matter_most = $26, preferred_place_of_care = $27, \
            preferred_place_of_death = $28, daily_routine_preferences = $29, \
            personal_care_preferences = $30, food_and_drink_preferences = $31, \
            sleep_preferences = $32, clothing_preferences = $33, environment_preferences \
            = $34, pet_care_wishes = $35, pain_management_preferences = $36, \
            attitude_to_hospital_admission = $37, attitude_to_intensive_care = $38, \
            attitude_to_artificial_nutrition = $39, attitude_to_artificial_hydration = \
            $40, medication_preferences = $41, complementary_therapy_preferences = $42, \
            other_treatment_wishes = $43, preferred_language = $44, communication_aids = \
            $45, how_to_share_information = $46, who_to_involve_in_decisions = $47, \
            information_sharing_restrictions = $48, preferred_communication_style = $49, \
            primary_contact_name = $50, primary_contact_relationship = $51, \
            primary_contact_phone = $52, primary_contact_email = $53, \
            secondary_contact_name = $54, secondary_contact_relationship = $55, \
            secondary_contact_phone = $56, people_who_should_visit = $57, \
            people_who_should_not_visit = $58, support_network_details = $59, \
            financial_arrangements = $60, property_arrangements = $61, insurance_details \
            = $62, will_location = $63, has_lasting_power_of_attorney = $64, lpa_details \
            = $65, funeral_wishes = $66, burial_or_cremation = $67, \
            other_practical_matters = $68, maker_signature_obtained = $69, \
            maker_signature_date = $70, witness_name = $71, witness_address = $72, \
            witness_signature_obtained = $73, witness_signature_date = $74, review_date \
            = $75, review_notes = $76, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.address)
        .bind(&self.postcode)
        .bind(self.date_of_birth)
        .bind(&self.nhs_number)
        .bind(&self.phone)
        .bind(&self.email)
        .bind(&self.gp_name)
        .bind(&self.gp_practice)
        .bind(&self.reason_for_statement)
        .bind(&self.current_health_status)
        .bind(&self.current_diagnoses)
        .bind(&self.has_discussed_with_family)
        .bind(&self.has_discussed_with_clinician)
        .bind(&self.discussion_details)
        .bind(&self.personal_values)
        .bind(&self.quality_of_life_priorities)
        .bind(&self.religious_beliefs)
        .bind(&self.spiritual_needs)
        .bind(&self.cultural_considerations)
        .bind(&self.fears_and_concerns)
        .bind(&self.things_that_matter_most)
        .bind(&self.preferred_place_of_care)
        .bind(&self.preferred_place_of_death)
        .bind(&self.daily_routine_preferences)
        .bind(&self.personal_care_preferences)
        .bind(&self.food_and_drink_preferences)
        .bind(&self.sleep_preferences)
        .bind(&self.clothing_preferences)
        .bind(&self.environment_preferences)
        .bind(&self.pet_care_wishes)
        .bind(&self.pain_management_preferences)
        .bind(&self.attitude_to_hospital_admission)
        .bind(&self.attitude_to_intensive_care)
        .bind(&self.attitude_to_artificial_nutrition)
        .bind(&self.attitude_to_artificial_hydration)
        .bind(&self.medication_preferences)
        .bind(&self.complementary_therapy_preferences)
        .bind(&self.other_treatment_wishes)
        .bind(&self.preferred_language)
        .bind(&self.communication_aids)
        .bind(&self.how_to_share_information)
        .bind(&self.who_to_involve_in_decisions)
        .bind(&self.information_sharing_restrictions)
        .bind(&self.preferred_communication_style)
        .bind(&self.primary_contact_name)
        .bind(&self.primary_contact_relationship)
        .bind(&self.primary_contact_phone)
        .bind(&self.primary_contact_email)
        .bind(&self.secondary_contact_name)
        .bind(&self.secondary_contact_relationship)
        .bind(&self.secondary_contact_phone)
        .bind(&self.people_who_should_visit)
        .bind(&self.people_who_should_not_visit)
        .bind(&self.support_network_details)
        .bind(&self.financial_arrangements)
        .bind(&self.property_arrangements)
        .bind(&self.insurance_details)
        .bind(&self.will_location)
        .bind(&self.has_lasting_power_of_attorney)
        .bind(&self.lpa_details)
        .bind(&self.funeral_wishes)
        .bind(&self.burial_or_cremation)
        .bind(&self.other_practical_matters)
        .bind(&self.maker_signature_obtained)
        .bind(self.maker_signature_date)
        .bind(&self.witness_name)
        .bind(&self.witness_address)
        .bind(&self.witness_signature_obtained)
        .bind(self.witness_signature_date)
        .bind(self.review_date)
        .bind(&self.review_notes)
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

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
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
        .prefix("api/advance-statement-about-care/assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(update))
}
