#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::structured_medication_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_name: String,
    pub clinician_role: String,
    pub reviewed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub consultation_mode: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub frailty_status: String,
    pub lives_in_care_home: String,
    #[validate(length(max = TEXT_MAX))]
    pub long_term_conditions: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_reported_issues: String,
    #[validate(length(max = TEXT_MAX))]
    pub what_matters_to_patient: String,
    #[validate(length(max = TEXT_MAX))]
    pub shared_decisions: String,
    #[validate(length(max = TEXT_MAX))]
    pub monitoring_due: String,
    pub overdue_monitoring_count: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub follow_up_plan: String,
    #[validate(custom(function = "plausible_date"))]
    pub follow_up_date: Option<Date>,
    pub review_completed: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO structured_medication_reviews (patient_id, clinician_id, \
            clinician_name, clinician_role, reviewed_at, care_setting, consultation_mode, \
            patient_identifier, age_band, sex, frailty_status, lives_in_care_home, \
            long_term_conditions, presenting_problems, patient_reported_issues, \
            what_matters_to_patient, shared_decisions, monitoring_due, \
            overdue_monitoring_count, follow_up_plan, follow_up_date, review_completed) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, \
            $17, $18, $19, $20, $21, $22) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.care_setting)
        .bind(&self.consultation_mode)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.frailty_status)
        .bind(&self.lives_in_care_home)
        .bind(&self.long_term_conditions)
        .bind(&self.presenting_problems)
        .bind(&self.patient_reported_issues)
        .bind(&self.what_matters_to_patient)
        .bind(&self.shared_decisions)
        .bind(&self.monitoring_due)
        .bind(self.overdue_monitoring_count)
        .bind(&self.follow_up_plan)
        .bind(self.follow_up_date)
        .bind(&self.review_completed)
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
            "UPDATE structured_medication_reviews SET patient_id = $2, clinician_id = $3, \
            clinician_name = $4, clinician_role = $5, reviewed_at = $6, care_setting = \
            $7, consultation_mode = $8, patient_identifier = $9, age_band = $10, sex = \
            $11, frailty_status = $12, lives_in_care_home = $13, long_term_conditions = \
            $14, presenting_problems = $15, patient_reported_issues = $16, \
            what_matters_to_patient = $17, shared_decisions = $18, monitoring_due = $19, \
            overdue_monitoring_count = $20, follow_up_plan = $21, follow_up_date = $22, \
            review_completed = $23, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($24::timestamptz IS NULL OR updated_at = $24) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.care_setting)
        .bind(&self.consultation_mode)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.frailty_status)
        .bind(&self.lives_in_care_home)
        .bind(&self.long_term_conditions)
        .bind(&self.presenting_problems)
        .bind(&self.patient_reported_issues)
        .bind(&self.what_matters_to_patient)
        .bind(&self.shared_decisions)
        .bind(&self.monitoring_due)
        .bind(self.overdue_monitoring_count)
        .bind(&self.follow_up_plan)
        .bind(self.follow_up_date)
        .bind(&self.review_completed)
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
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub reviewed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub consultation_mode: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub frailty_status: PatchValue<String>,
    #[serde(default)]
    pub lives_in_care_home: PatchValue<String>,
    #[serde(default)]
    pub long_term_conditions: PatchValue<String>,
    #[serde(default)]
    pub presenting_problems: PatchValue<String>,
    #[serde(default)]
    pub patient_reported_issues: PatchValue<String>,
    #[serde(default)]
    pub what_matters_to_patient: PatchValue<String>,
    #[serde(default)]
    pub shared_decisions: PatchValue<String>,
    #[serde(default)]
    pub monitoring_due: PatchValue<String>,
    #[serde(default)]
    pub overdue_monitoring_count: PatchNullable<i32>,
    #[serde(default)]
    pub follow_up_plan: PatchValue<String>,
    #[serde(default)]
    pub follow_up_date: PatchNullable<Date>,
    #[serde(default)]
    pub review_completed: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            consultation_mode: self.consultation_mode.apply(current.consultation_mode),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            frailty_status: self.frailty_status.apply(current.frailty_status),
            lives_in_care_home: self.lives_in_care_home.apply(current.lives_in_care_home),
            long_term_conditions: self.long_term_conditions.apply(current.long_term_conditions),
            presenting_problems: self.presenting_problems.apply(current.presenting_problems),
            patient_reported_issues: self.patient_reported_issues.apply(current.patient_reported_issues),
            what_matters_to_patient: self.what_matters_to_patient.apply(current.what_matters_to_patient),
            shared_decisions: self.shared_decisions.apply(current.shared_decisions),
            monitoring_due: self.monitoring_due.apply(current.monitoring_due),
            overdue_monitoring_count: self.overdue_monitoring_count.apply(current.overdue_monitoring_count),
            follow_up_plan: self.follow_up_plan.apply(current.follow_up_plan),
            follow_up_date: self.follow_up_date.apply(current.follow_up_date),
            review_completed: self.review_completed.apply(current.review_completed),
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
        .prefix("api/structured-medication-review/structured_medication_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
