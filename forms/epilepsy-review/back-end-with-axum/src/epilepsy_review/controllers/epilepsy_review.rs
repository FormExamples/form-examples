#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::epilepsy_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    #[validate(length(max = TEXT_MAX))]
    pub reviewer_name: String,
    pub reviewer_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub reviewed_at: Option<Date>,
    pub care_setting: String,
    pub review_type: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub months_since_last_review: Option<f64>,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub epilepsy_type: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub age_at_onset: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub years_since_diagnosis: Option<f64>,
    pub learning_disability: String,
    #[validate(length(max = TEXT_MAX))]
    pub seizure_types: String,
    pub seizure_frequency: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_seizure_date: Option<Date>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub seizure_free_months: Option<f64>,
    pub seizure_trend: String,
    #[validate(length(max = TEXT_MAX))]
    pub current_asms: String,
    pub asm_adherence: String,
    pub asm_side_effects: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub drug_level: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub triggers: String,
    pub sudep_discussed: String,
    pub status_epilepticus: String,
    pub seizure_injury: String,
    pub dvla_eligible: String,
    pub currently_driving: String,
    pub bathing_advice_given: String,
    pub woman_of_childbearing_potential: String,
    pub on_valproate: String,
    pub pregnancy_prevention_programme: String,
    pub folic_acid: String,
    pub contraception_interaction_reviewed: String,
    pub mental_health_concern: String,
    pub specialist_review_needed: String,
    #[validate(custom(function = "plausible_date"))]
    pub next_review_due: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub care_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub review_context: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO epilepsy_reviews (reviewer_name, reviewer_role, reviewed_at, \
            care_setting, review_type, months_since_last_review, patient_identifier, \
            age_band, sex, epilepsy_type, age_at_onset, years_since_diagnosis, \
            learning_disability, seizure_types, seizure_frequency, last_seizure_date, \
            seizure_free_months, seizure_trend, current_asms, asm_adherence, \
            asm_side_effects, drug_level, triggers, sudep_discussed, status_epilepticus, \
            seizure_injury, dvla_eligible, currently_driving, bathing_advice_given, \
            woman_of_childbearing_potential, on_valproate, pregnancy_prevention_programme, \
            folic_acid, contraception_interaction_reviewed, mental_health_concern, \
            specialist_review_needed, next_review_due, care_plan, review_context, patient_id, \
            clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, \
            $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41) RETURNING *",
        )
        .bind(&self.reviewer_name)
        .bind(&self.reviewer_role)
        .bind(self.reviewed_at)
        .bind(&self.care_setting)
        .bind(&self.review_type)
        .bind(self.months_since_last_review)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.epilepsy_type)
        .bind(self.age_at_onset)
        .bind(self.years_since_diagnosis)
        .bind(&self.learning_disability)
        .bind(&self.seizure_types)
        .bind(&self.seizure_frequency)
        .bind(self.last_seizure_date)
        .bind(self.seizure_free_months)
        .bind(&self.seizure_trend)
        .bind(&self.current_asms)
        .bind(&self.asm_adherence)
        .bind(&self.asm_side_effects)
        .bind(self.drug_level)
        .bind(&self.triggers)
        .bind(&self.sudep_discussed)
        .bind(&self.status_epilepticus)
        .bind(&self.seizure_injury)
        .bind(&self.dvla_eligible)
        .bind(&self.currently_driving)
        .bind(&self.bathing_advice_given)
        .bind(&self.woman_of_childbearing_potential)
        .bind(&self.on_valproate)
        .bind(&self.pregnancy_prevention_programme)
        .bind(&self.folic_acid)
        .bind(&self.contraception_interaction_reviewed)
        .bind(&self.mental_health_concern)
        .bind(&self.specialist_review_needed)
        .bind(self.next_review_due)
        .bind(&self.care_plan)
        .bind(&self.review_context)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
            "UPDATE epilepsy_reviews SET reviewer_name = $2, reviewer_role = $3, \
            reviewed_at = $4, care_setting = $5, review_type = $6, \
            months_since_last_review = $7, patient_identifier = $8, age_band = $9, sex = \
            $10, epilepsy_type = $11, age_at_onset = $12, years_since_diagnosis = $13, \
            learning_disability = $14, seizure_types = $15, seizure_frequency = $16, \
            last_seizure_date = $17, seizure_free_months = $18, seizure_trend = $19, \
            current_asms = $20, asm_adherence = $21, asm_side_effects = $22, drug_level \
            = $23, triggers = $24, sudep_discussed = $25, status_epilepticus = $26, \
            seizure_injury = $27, dvla_eligible = $28, currently_driving = $29, \
            bathing_advice_given = $30, woman_of_childbearing_potential = $31, \
            on_valproate = $32, pregnancy_prevention_programme = $33, folic_acid = $34, \
            contraception_interaction_reviewed = $35, mental_health_concern = $36, \
            specialist_review_needed = $37, next_review_due = $38, care_plan = $39, \
            review_context = $40, patient_id = $41, clinician_id = $42, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($43::timestamptz IS NULL OR updated_at = $43) RETURNING *",
        )
        .bind(id)
        .bind(&self.reviewer_name)
        .bind(&self.reviewer_role)
        .bind(self.reviewed_at)
        .bind(&self.care_setting)
        .bind(&self.review_type)
        .bind(self.months_since_last_review)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.epilepsy_type)
        .bind(self.age_at_onset)
        .bind(self.years_since_diagnosis)
        .bind(&self.learning_disability)
        .bind(&self.seizure_types)
        .bind(&self.seizure_frequency)
        .bind(self.last_seizure_date)
        .bind(self.seizure_free_months)
        .bind(&self.seizure_trend)
        .bind(&self.current_asms)
        .bind(&self.asm_adherence)
        .bind(&self.asm_side_effects)
        .bind(self.drug_level)
        .bind(&self.triggers)
        .bind(&self.sudep_discussed)
        .bind(&self.status_epilepticus)
        .bind(&self.seizure_injury)
        .bind(&self.dvla_eligible)
        .bind(&self.currently_driving)
        .bind(&self.bathing_advice_given)
        .bind(&self.woman_of_childbearing_potential)
        .bind(&self.on_valproate)
        .bind(&self.pregnancy_prevention_programme)
        .bind(&self.folic_acid)
        .bind(&self.contraception_interaction_reviewed)
        .bind(&self.mental_health_concern)
        .bind(&self.specialist_review_needed)
        .bind(self.next_review_due)
        .bind(&self.care_plan)
        .bind(&self.review_context)
        .bind(self.patient_id)
        .bind(self.clinician_id)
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
    pub reviewer_name: PatchValue<String>,
    #[serde(default)]
    pub reviewer_role: PatchValue<String>,
    #[serde(default)]
    pub reviewed_at: PatchNullable<Date>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub review_type: PatchValue<String>,
    #[serde(default)]
    pub months_since_last_review: PatchNullable<f64>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub epilepsy_type: PatchValue<String>,
    #[serde(default)]
    pub age_at_onset: PatchNullable<f64>,
    #[serde(default)]
    pub years_since_diagnosis: PatchNullable<f64>,
    #[serde(default)]
    pub learning_disability: PatchValue<String>,
    #[serde(default)]
    pub seizure_types: PatchValue<String>,
    #[serde(default)]
    pub seizure_frequency: PatchValue<String>,
    #[serde(default)]
    pub last_seizure_date: PatchNullable<Date>,
    #[serde(default)]
    pub seizure_free_months: PatchNullable<f64>,
    #[serde(default)]
    pub seizure_trend: PatchValue<String>,
    #[serde(default)]
    pub current_asms: PatchValue<String>,
    #[serde(default)]
    pub asm_adherence: PatchValue<String>,
    #[serde(default)]
    pub asm_side_effects: PatchValue<String>,
    #[serde(default)]
    pub drug_level: PatchNullable<f64>,
    #[serde(default)]
    pub triggers: PatchValue<String>,
    #[serde(default)]
    pub sudep_discussed: PatchValue<String>,
    #[serde(default)]
    pub status_epilepticus: PatchValue<String>,
    #[serde(default)]
    pub seizure_injury: PatchValue<String>,
    #[serde(default)]
    pub dvla_eligible: PatchValue<String>,
    #[serde(default)]
    pub currently_driving: PatchValue<String>,
    #[serde(default)]
    pub bathing_advice_given: PatchValue<String>,
    #[serde(default)]
    pub woman_of_childbearing_potential: PatchValue<String>,
    #[serde(default)]
    pub on_valproate: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_prevention_programme: PatchValue<String>,
    #[serde(default)]
    pub folic_acid: PatchValue<String>,
    #[serde(default)]
    pub contraception_interaction_reviewed: PatchValue<String>,
    #[serde(default)]
    pub mental_health_concern: PatchValue<String>,
    #[serde(default)]
    pub specialist_review_needed: PatchValue<String>,
    #[serde(default)]
    pub next_review_due: PatchNullable<Date>,
    #[serde(default)]
    pub care_plan: PatchValue<String>,
    #[serde(default)]
    pub review_context: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            reviewer_name: self.reviewer_name.apply(current.reviewer_name),
            reviewer_role: self.reviewer_role.apply(current.reviewer_role),
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            review_type: self.review_type.apply(current.review_type),
            months_since_last_review: self.months_since_last_review.apply(current.months_since_last_review),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            epilepsy_type: self.epilepsy_type.apply(current.epilepsy_type),
            age_at_onset: self.age_at_onset.apply(current.age_at_onset),
            years_since_diagnosis: self.years_since_diagnosis.apply(current.years_since_diagnosis),
            learning_disability: self.learning_disability.apply(current.learning_disability),
            seizure_types: self.seizure_types.apply(current.seizure_types),
            seizure_frequency: self.seizure_frequency.apply(current.seizure_frequency),
            last_seizure_date: self.last_seizure_date.apply(current.last_seizure_date),
            seizure_free_months: self.seizure_free_months.apply(current.seizure_free_months),
            seizure_trend: self.seizure_trend.apply(current.seizure_trend),
            current_asms: self.current_asms.apply(current.current_asms),
            asm_adherence: self.asm_adherence.apply(current.asm_adherence),
            asm_side_effects: self.asm_side_effects.apply(current.asm_side_effects),
            drug_level: self.drug_level.apply(current.drug_level),
            triggers: self.triggers.apply(current.triggers),
            sudep_discussed: self.sudep_discussed.apply(current.sudep_discussed),
            status_epilepticus: self.status_epilepticus.apply(current.status_epilepticus),
            seizure_injury: self.seizure_injury.apply(current.seizure_injury),
            dvla_eligible: self.dvla_eligible.apply(current.dvla_eligible),
            currently_driving: self.currently_driving.apply(current.currently_driving),
            bathing_advice_given: self.bathing_advice_given.apply(current.bathing_advice_given),
            woman_of_childbearing_potential: self.woman_of_childbearing_potential.apply(current.woman_of_childbearing_potential),
            on_valproate: self.on_valproate.apply(current.on_valproate),
            pregnancy_prevention_programme: self.pregnancy_prevention_programme.apply(current.pregnancy_prevention_programme),
            folic_acid: self.folic_acid.apply(current.folic_acid),
            contraception_interaction_reviewed: self.contraception_interaction_reviewed.apply(current.contraception_interaction_reviewed),
            mental_health_concern: self.mental_health_concern.apply(current.mental_health_concern),
            specialist_review_needed: self.specialist_review_needed.apply(current.specialist_review_needed),
            next_review_due: self.next_review_due.apply(current.next_review_due),
            care_plan: self.care_plan.apply(current.care_plan),
            review_context: self.review_context.apply(current.review_context),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/epilepsy-review/epilepsy_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
