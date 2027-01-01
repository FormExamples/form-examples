#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_kingdom_statement_of_fitness_for_works::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub medical_practice_id: Uuid,
    pub status: String,
    #[validate(custom(function = "plausible_date"))]
    pub assessment_date: Option<Date>,
    pub assessment_method: String,
    pub general_fitness_considered: String,
    #[validate(length(max = TEXT_MAX))]
    pub diagnosis_text: String,
    pub diagnosis_snomed_code: String,
    pub diagnosis_snomed_display: String,
    pub diagnosis_category: String,
    #[validate(custom(function = "plausible_date"))]
    pub condition_first_recorded_date: Option<Date>,
    pub is_automatic_disability: String,
    pub is_non_medical: String,
    pub fitness_for_work: String,
    pub adaptation_phased_return: String,
    pub adaptation_altered_hours: String,
    pub adaptation_amended_duties: String,
    pub adaptation_workplace_adaptations: String,
    #[validate(length(max = TEXT_MAX))]
    pub comments: String,
    pub period_type: String,
    pub period_duration_value: Option<i32>,
    pub period_duration_unit: String,
    #[validate(custom(function = "plausible_date"))]
    pub period_from: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub period_to: Option<Date>,
    pub will_assess_again: String,
    #[validate(custom(function = "plausible_date"))]
    pub planned_review_date: Option<Date>,
    pub issued_at: Option<DateTimeWithTimeZone>,
    pub issued_via: String,
    pub issue_setting: String,
    pub safeguarding_concern: String,
    #[validate(length(max = TEXT_MAX))]
    pub safeguarding_notes: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_signature_svg: String,
    pub clinician_signed_at: Option<DateTimeWithTimeZone>,
    #[serde(default)]
    pub is_duplicate_of: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_kingdom_statement_of_fitness_for_works (patient_id, \
            clinician_id, medical_practice_id, status, assessment_date, \
            assessment_method, general_fitness_considered, diagnosis_text, \
            diagnosis_snomed_code, diagnosis_snomed_display, diagnosis_category, \
            condition_first_recorded_date, is_automatic_disability, is_non_medical, \
            fitness_for_work, adaptation_phased_return, adaptation_altered_hours, \
            adaptation_amended_duties, adaptation_workplace_adaptations, comments, \
            period_type, period_duration_value, period_duration_unit, period_from, \
            period_to, will_assess_again, planned_review_date, issued_at, issued_via, \
            issue_setting, safeguarding_concern, safeguarding_notes, \
            clinician_signature_svg, clinician_signed_at, is_duplicate_of) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, \
            $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, \
            $34, $35) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.medical_practice_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_method)
        .bind(&self.general_fitness_considered)
        .bind(&self.diagnosis_text)
        .bind(&self.diagnosis_snomed_code)
        .bind(&self.diagnosis_snomed_display)
        .bind(&self.diagnosis_category)
        .bind(self.condition_first_recorded_date)
        .bind(&self.is_automatic_disability)
        .bind(&self.is_non_medical)
        .bind(&self.fitness_for_work)
        .bind(&self.adaptation_phased_return)
        .bind(&self.adaptation_altered_hours)
        .bind(&self.adaptation_amended_duties)
        .bind(&self.adaptation_workplace_adaptations)
        .bind(&self.comments)
        .bind(&self.period_type)
        .bind(self.period_duration_value)
        .bind(&self.period_duration_unit)
        .bind(self.period_from)
        .bind(self.period_to)
        .bind(&self.will_assess_again)
        .bind(self.planned_review_date)
        .bind(self.issued_at)
        .bind(&self.issued_via)
        .bind(&self.issue_setting)
        .bind(&self.safeguarding_concern)
        .bind(&self.safeguarding_notes)
        .bind(&self.clinician_signature_svg)
        .bind(self.clinician_signed_at)
        .bind(self.is_duplicate_of)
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
            "UPDATE united_kingdom_statement_of_fitness_for_works SET patient_id = $2, \
            clinician_id = $3, medical_practice_id = $4, status = $5, assessment_date = \
            $6, assessment_method = $7, general_fitness_considered = $8, diagnosis_text \
            = $9, diagnosis_snomed_code = $10, diagnosis_snomed_display = $11, \
            diagnosis_category = $12, condition_first_recorded_date = $13, \
            is_automatic_disability = $14, is_non_medical = $15, fitness_for_work = $16, \
            adaptation_phased_return = $17, adaptation_altered_hours = $18, \
            adaptation_amended_duties = $19, adaptation_workplace_adaptations = $20, \
            comments = $21, period_type = $22, period_duration_value = $23, \
            period_duration_unit = $24, period_from = $25, period_to = $26, \
            will_assess_again = $27, planned_review_date = $28, issued_at = $29, \
            issued_via = $30, issue_setting = $31, safeguarding_concern = $32, \
            safeguarding_notes = $33, clinician_signature_svg = $34, clinician_signed_at \
            = $35, is_duplicate_of = $36, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($37::timestamptz IS NULL OR updated_at = $37) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.medical_practice_id)
        .bind(&self.status)
        .bind(self.assessment_date)
        .bind(&self.assessment_method)
        .bind(&self.general_fitness_considered)
        .bind(&self.diagnosis_text)
        .bind(&self.diagnosis_snomed_code)
        .bind(&self.diagnosis_snomed_display)
        .bind(&self.diagnosis_category)
        .bind(self.condition_first_recorded_date)
        .bind(&self.is_automatic_disability)
        .bind(&self.is_non_medical)
        .bind(&self.fitness_for_work)
        .bind(&self.adaptation_phased_return)
        .bind(&self.adaptation_altered_hours)
        .bind(&self.adaptation_amended_duties)
        .bind(&self.adaptation_workplace_adaptations)
        .bind(&self.comments)
        .bind(&self.period_type)
        .bind(self.period_duration_value)
        .bind(&self.period_duration_unit)
        .bind(self.period_from)
        .bind(self.period_to)
        .bind(&self.will_assess_again)
        .bind(self.planned_review_date)
        .bind(self.issued_at)
        .bind(&self.issued_via)
        .bind(&self.issue_setting)
        .bind(&self.safeguarding_concern)
        .bind(&self.safeguarding_notes)
        .bind(&self.clinician_signature_svg)
        .bind(self.clinician_signed_at)
        .bind(self.is_duplicate_of)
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
    pub medical_practice_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub assessment_date: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_method: PatchValue<String>,
    #[serde(default)]
    pub general_fitness_considered: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_text: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_snomed_code: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_snomed_display: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_category: PatchValue<String>,
    #[serde(default)]
    pub condition_first_recorded_date: PatchNullable<Date>,
    #[serde(default)]
    pub is_automatic_disability: PatchValue<String>,
    #[serde(default)]
    pub is_non_medical: PatchValue<String>,
    #[serde(default)]
    pub fitness_for_work: PatchValue<String>,
    #[serde(default)]
    pub adaptation_phased_return: PatchValue<String>,
    #[serde(default)]
    pub adaptation_altered_hours: PatchValue<String>,
    #[serde(default)]
    pub adaptation_amended_duties: PatchValue<String>,
    #[serde(default)]
    pub adaptation_workplace_adaptations: PatchValue<String>,
    #[serde(default)]
    pub comments: PatchValue<String>,
    #[serde(default)]
    pub period_type: PatchValue<String>,
    #[serde(default)]
    pub period_duration_value: PatchNullable<i32>,
    #[serde(default)]
    pub period_duration_unit: PatchValue<String>,
    #[serde(default)]
    pub period_from: PatchNullable<Date>,
    #[serde(default)]
    pub period_to: PatchNullable<Date>,
    #[serde(default)]
    pub will_assess_again: PatchValue<String>,
    #[serde(default)]
    pub planned_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub issued_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub issued_via: PatchValue<String>,
    #[serde(default)]
    pub issue_setting: PatchValue<String>,
    #[serde(default)]
    pub safeguarding_concern: PatchValue<String>,
    #[serde(default)]
    pub safeguarding_notes: PatchValue<String>,
    #[serde(default)]
    pub clinician_signature_svg: PatchValue<String>,
    #[serde(default)]
    pub clinician_signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub is_duplicate_of: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            medical_practice_id: self.medical_practice_id.apply(current.medical_practice_id),
            status: self.status.apply(current.status),
            assessment_date: self.assessment_date.apply(current.assessment_date),
            assessment_method: self.assessment_method.apply(current.assessment_method),
            general_fitness_considered: self.general_fitness_considered.apply(current.general_fitness_considered),
            diagnosis_text: self.diagnosis_text.apply(current.diagnosis_text),
            diagnosis_snomed_code: self.diagnosis_snomed_code.apply(current.diagnosis_snomed_code),
            diagnosis_snomed_display: self.diagnosis_snomed_display.apply(current.diagnosis_snomed_display),
            diagnosis_category: self.diagnosis_category.apply(current.diagnosis_category),
            condition_first_recorded_date: self.condition_first_recorded_date.apply(current.condition_first_recorded_date),
            is_automatic_disability: self.is_automatic_disability.apply(current.is_automatic_disability),
            is_non_medical: self.is_non_medical.apply(current.is_non_medical),
            fitness_for_work: self.fitness_for_work.apply(current.fitness_for_work),
            adaptation_phased_return: self.adaptation_phased_return.apply(current.adaptation_phased_return),
            adaptation_altered_hours: self.adaptation_altered_hours.apply(current.adaptation_altered_hours),
            adaptation_amended_duties: self.adaptation_amended_duties.apply(current.adaptation_amended_duties),
            adaptation_workplace_adaptations: self.adaptation_workplace_adaptations.apply(current.adaptation_workplace_adaptations),
            comments: self.comments.apply(current.comments),
            period_type: self.period_type.apply(current.period_type),
            period_duration_value: self.period_duration_value.apply(current.period_duration_value),
            period_duration_unit: self.period_duration_unit.apply(current.period_duration_unit),
            period_from: self.period_from.apply(current.period_from),
            period_to: self.period_to.apply(current.period_to),
            will_assess_again: self.will_assess_again.apply(current.will_assess_again),
            planned_review_date: self.planned_review_date.apply(current.planned_review_date),
            issued_at: self.issued_at.apply(current.issued_at),
            issued_via: self.issued_via.apply(current.issued_via),
            issue_setting: self.issue_setting.apply(current.issue_setting),
            safeguarding_concern: self.safeguarding_concern.apply(current.safeguarding_concern),
            safeguarding_notes: self.safeguarding_notes.apply(current.safeguarding_notes),
            clinician_signature_svg: self.clinician_signature_svg.apply(current.clinician_signature_svg),
            clinician_signed_at: self.clinician_signed_at.apply(current.clinician_signed_at),
            is_duplicate_of: self.is_duplicate_of.apply(current.is_duplicate_of),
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
        .prefix("api/united-kingdom-statement-of-fitness-for-work/united_kingdom_statement_of_fitness_for_works/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
