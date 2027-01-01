#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::breast_screenings::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub reporting_clinician_role: String,
    pub reported_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub screening_unit: String,
    pub episode_type: String,
    pub patient_identifier: String,
    pub age_years: Option<i32>,
    #[validate(custom(function = "plausible_date"))]
    pub last_screened_date: Option<Date>,
    pub higher_risk_surveillance: String,
    pub symptomatic: String,
    pub consent_given: String,
    pub views_taken: String,
    pub image_adequacy: String,
    pub first_read_opinion: String,
    pub second_read_opinion: String,
    pub arbitration_outcome: String,
    pub reading_outcome: String,
    pub assessment_performed: String,
    #[validate(length(max = TEXT_MAX))]
    pub assessment_modalities: String,
    pub imaging_classification: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_context: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO breast_screenings (patient_id, clinician_id, \
            reporting_clinician_role, reported_at, screening_unit, episode_type, \
            patient_identifier, age_years, last_screened_date, higher_risk_surveillance, \
            symptomatic, consent_given, views_taken, image_adequacy, first_read_opinion, \
            second_read_opinion, arbitration_outcome, reading_outcome, assessment_performed, \
            assessment_modalities, imaging_classification, clinical_context) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, \
            $20, $21, $22) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.reporting_clinician_role)
        .bind(self.reported_at)
        .bind(&self.screening_unit)
        .bind(&self.episode_type)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(self.last_screened_date)
        .bind(&self.higher_risk_surveillance)
        .bind(&self.symptomatic)
        .bind(&self.consent_given)
        .bind(&self.views_taken)
        .bind(&self.image_adequacy)
        .bind(&self.first_read_opinion)
        .bind(&self.second_read_opinion)
        .bind(&self.arbitration_outcome)
        .bind(&self.reading_outcome)
        .bind(&self.assessment_performed)
        .bind(&self.assessment_modalities)
        .bind(self.imaging_classification)
        .bind(&self.clinical_context)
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
            "UPDATE breast_screenings SET patient_id = $2, clinician_id = $3, \
            reporting_clinician_role = $4, reported_at = $5, screening_unit = $6, \
            episode_type = $7, patient_identifier = $8, age_years = $9, \
            last_screened_date = $10, higher_risk_surveillance = $11, symptomatic = $12, \
            consent_given = $13, views_taken = $14, image_adequacy = $15, \
            first_read_opinion = $16, second_read_opinion = $17, arbitration_outcome = \
            $18, reading_outcome = $19, assessment_performed = $20, \
            assessment_modalities = $21, imaging_classification = $22, clinical_context \
            = $23, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($24::timestamptz IS NULL OR updated_at = $24) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.reporting_clinician_role)
        .bind(self.reported_at)
        .bind(&self.screening_unit)
        .bind(&self.episode_type)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(self.last_screened_date)
        .bind(&self.higher_risk_surveillance)
        .bind(&self.symptomatic)
        .bind(&self.consent_given)
        .bind(&self.views_taken)
        .bind(&self.image_adequacy)
        .bind(&self.first_read_opinion)
        .bind(&self.second_read_opinion)
        .bind(&self.arbitration_outcome)
        .bind(&self.reading_outcome)
        .bind(&self.assessment_performed)
        .bind(&self.assessment_modalities)
        .bind(self.imaging_classification)
        .bind(&self.clinical_context)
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
    pub reporting_clinician_role: PatchValue<String>,
    #[serde(default)]
    pub reported_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub screening_unit: PatchValue<String>,
    #[serde(default)]
    pub episode_type: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_years: PatchNullable<i32>,
    #[serde(default)]
    pub last_screened_date: PatchNullable<Date>,
    #[serde(default)]
    pub higher_risk_surveillance: PatchValue<String>,
    #[serde(default)]
    pub symptomatic: PatchValue<String>,
    #[serde(default)]
    pub consent_given: PatchValue<String>,
    #[serde(default)]
    pub views_taken: PatchValue<String>,
    #[serde(default)]
    pub image_adequacy: PatchValue<String>,
    #[serde(default)]
    pub first_read_opinion: PatchValue<String>,
    #[serde(default)]
    pub second_read_opinion: PatchValue<String>,
    #[serde(default)]
    pub arbitration_outcome: PatchValue<String>,
    #[serde(default)]
    pub reading_outcome: PatchValue<String>,
    #[serde(default)]
    pub assessment_performed: PatchValue<String>,
    #[serde(default)]
    pub assessment_modalities: PatchValue<String>,
    #[serde(default)]
    pub imaging_classification: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_context: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            reporting_clinician_role: self.reporting_clinician_role.apply(current.reporting_clinician_role),
            reported_at: self.reported_at.apply(current.reported_at),
            screening_unit: self.screening_unit.apply(current.screening_unit),
            episode_type: self.episode_type.apply(current.episode_type),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_years: self.age_years.apply(current.age_years),
            last_screened_date: self.last_screened_date.apply(current.last_screened_date),
            higher_risk_surveillance: self.higher_risk_surveillance.apply(current.higher_risk_surveillance),
            symptomatic: self.symptomatic.apply(current.symptomatic),
            consent_given: self.consent_given.apply(current.consent_given),
            views_taken: self.views_taken.apply(current.views_taken),
            image_adequacy: self.image_adequacy.apply(current.image_adequacy),
            first_read_opinion: self.first_read_opinion.apply(current.first_read_opinion),
            second_read_opinion: self.second_read_opinion.apply(current.second_read_opinion),
            arbitration_outcome: self.arbitration_outcome.apply(current.arbitration_outcome),
            reading_outcome: self.reading_outcome.apply(current.reading_outcome),
            assessment_performed: self.assessment_performed.apply(current.assessment_performed),
            assessment_modalities: self.assessment_modalities.apply(current.assessment_modalities),
            imaging_classification: self.imaging_classification.apply(current.imaging_classification),
            clinical_context: self.clinical_context.apply(current.clinical_context),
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
        .prefix("api/breast-screening/breast_screenings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
