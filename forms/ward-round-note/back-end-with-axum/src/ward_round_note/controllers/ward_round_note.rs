#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::ward_round_notes::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_name: String,
    pub clinician_grade: String,
    pub reviewed_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub ward: String,
    pub patient_identifier: String,
    #[validate(custom(function = "plausible_date"))]
    pub admission_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub primary_diagnosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub overnight_events: String,
    pub no_overnight_events: String,
    #[validate(length(max = TEXT_MAX))]
    pub problem_list: String,
    #[validate(length(max = TEXT_MAX))]
    pub examination_summary: String,
    pub news2_total: Option<i32>,
    pub news2_single_param_three: String,
    pub observation_trend: String,
    #[validate(length(max = TEXT_MAX))]
    pub investigations_reviewed: String,
    pub no_investigations_outstanding: String,
    pub abnormal_result_flagged: String,
    pub abnormal_result_actioned: String,
    pub vte_status: String,
    pub vte_prophylaxis_in_place: String,
    #[validate(length(max = TEXT_MAX))]
    pub medication_changes: String,
    pub no_medication_changes: String,
    #[validate(length(max = TEXT_MAX))]
    pub plan_and_jobs: String,
    pub escalation_status: String,
    pub senior_review_present: String,
    #[validate(custom(function = "plausible_date"))]
    pub estimated_discharge_date: Option<Date>,
    pub discharge_not_estimable: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO ward_round_notes (patient_id, clinician_id, clinician_name, \
            clinician_grade, reviewed_at, ward, patient_identifier, admission_date, \
            primary_diagnosis, overnight_events, no_overnight_events, problem_list, \
            examination_summary, news2_total, news2_single_param_three, \
            observation_trend, investigations_reviewed, no_investigations_outstanding, \
            abnormal_result_flagged, abnormal_result_actioned, vte_status, \
            vte_prophylaxis_in_place, medication_changes, no_medication_changes, \
            plan_and_jobs, escalation_status, senior_review_present, \
            estimated_discharge_date, discharge_not_estimable, clinical_note) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_grade)
        .bind(self.reviewed_at)
        .bind(&self.ward)
        .bind(&self.patient_identifier)
        .bind(self.admission_date)
        .bind(&self.primary_diagnosis)
        .bind(&self.overnight_events)
        .bind(&self.no_overnight_events)
        .bind(&self.problem_list)
        .bind(&self.examination_summary)
        .bind(self.news2_total)
        .bind(&self.news2_single_param_three)
        .bind(&self.observation_trend)
        .bind(&self.investigations_reviewed)
        .bind(&self.no_investigations_outstanding)
        .bind(&self.abnormal_result_flagged)
        .bind(&self.abnormal_result_actioned)
        .bind(&self.vte_status)
        .bind(&self.vte_prophylaxis_in_place)
        .bind(&self.medication_changes)
        .bind(&self.no_medication_changes)
        .bind(&self.plan_and_jobs)
        .bind(&self.escalation_status)
        .bind(&self.senior_review_present)
        .bind(self.estimated_discharge_date)
        .bind(&self.discharge_not_estimable)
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
            "UPDATE ward_round_notes SET patient_id = $2, clinician_id = $3, \
            clinician_name = $4, clinician_grade = $5, reviewed_at = $6, ward = $7, \
            patient_identifier = $8, admission_date = $9, primary_diagnosis = $10, \
            overnight_events = $11, no_overnight_events = $12, problem_list = $13, \
            examination_summary = $14, news2_total = $15, news2_single_param_three = \
            $16, observation_trend = $17, investigations_reviewed = $18, \
            no_investigations_outstanding = $19, abnormal_result_flagged = $20, \
            abnormal_result_actioned = $21, vte_status = $22, vte_prophylaxis_in_place = \
            $23, medication_changes = $24, no_medication_changes = $25, plan_and_jobs = \
            $26, escalation_status = $27, senior_review_present = $28, \
            estimated_discharge_date = $29, discharge_not_estimable = $30, clinical_note \
            = $31, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($32::timestamptz IS NULL OR updated_at = $32) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_grade)
        .bind(self.reviewed_at)
        .bind(&self.ward)
        .bind(&self.patient_identifier)
        .bind(self.admission_date)
        .bind(&self.primary_diagnosis)
        .bind(&self.overnight_events)
        .bind(&self.no_overnight_events)
        .bind(&self.problem_list)
        .bind(&self.examination_summary)
        .bind(self.news2_total)
        .bind(&self.news2_single_param_three)
        .bind(&self.observation_trend)
        .bind(&self.investigations_reviewed)
        .bind(&self.no_investigations_outstanding)
        .bind(&self.abnormal_result_flagged)
        .bind(&self.abnormal_result_actioned)
        .bind(&self.vte_status)
        .bind(&self.vte_prophylaxis_in_place)
        .bind(&self.medication_changes)
        .bind(&self.no_medication_changes)
        .bind(&self.plan_and_jobs)
        .bind(&self.escalation_status)
        .bind(&self.senior_review_present)
        .bind(self.estimated_discharge_date)
        .bind(&self.discharge_not_estimable)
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
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_grade: PatchValue<String>,
    #[serde(default)]
    pub reviewed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub ward: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub admission_date: PatchNullable<Date>,
    #[serde(default)]
    pub primary_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub overnight_events: PatchValue<String>,
    #[serde(default)]
    pub no_overnight_events: PatchValue<String>,
    #[serde(default)]
    pub problem_list: PatchValue<String>,
    #[serde(default)]
    pub examination_summary: PatchValue<String>,
    #[serde(default)]
    pub news2_total: PatchNullable<i32>,
    #[serde(default)]
    pub news2_single_param_three: PatchValue<String>,
    #[serde(default)]
    pub observation_trend: PatchValue<String>,
    #[serde(default)]
    pub investigations_reviewed: PatchValue<String>,
    #[serde(default)]
    pub no_investigations_outstanding: PatchValue<String>,
    #[serde(default)]
    pub abnormal_result_flagged: PatchValue<String>,
    #[serde(default)]
    pub abnormal_result_actioned: PatchValue<String>,
    #[serde(default)]
    pub vte_status: PatchValue<String>,
    #[serde(default)]
    pub vte_prophylaxis_in_place: PatchValue<String>,
    #[serde(default)]
    pub medication_changes: PatchValue<String>,
    #[serde(default)]
    pub no_medication_changes: PatchValue<String>,
    #[serde(default)]
    pub plan_and_jobs: PatchValue<String>,
    #[serde(default)]
    pub escalation_status: PatchValue<String>,
    #[serde(default)]
    pub senior_review_present: PatchValue<String>,
    #[serde(default)]
    pub estimated_discharge_date: PatchNullable<Date>,
    #[serde(default)]
    pub discharge_not_estimable: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_grade: self.clinician_grade.apply(current.clinician_grade),
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            ward: self.ward.apply(current.ward),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            admission_date: self.admission_date.apply(current.admission_date),
            primary_diagnosis: self.primary_diagnosis.apply(current.primary_diagnosis),
            overnight_events: self.overnight_events.apply(current.overnight_events),
            no_overnight_events: self.no_overnight_events.apply(current.no_overnight_events),
            problem_list: self.problem_list.apply(current.problem_list),
            examination_summary: self.examination_summary.apply(current.examination_summary),
            news2_total: self.news2_total.apply(current.news2_total),
            news2_single_param_three: self.news2_single_param_three.apply(current.news2_single_param_three),
            observation_trend: self.observation_trend.apply(current.observation_trend),
            investigations_reviewed: self.investigations_reviewed.apply(current.investigations_reviewed),
            no_investigations_outstanding: self.no_investigations_outstanding.apply(current.no_investigations_outstanding),
            abnormal_result_flagged: self.abnormal_result_flagged.apply(current.abnormal_result_flagged),
            abnormal_result_actioned: self.abnormal_result_actioned.apply(current.abnormal_result_actioned),
            vte_status: self.vte_status.apply(current.vte_status),
            vte_prophylaxis_in_place: self.vte_prophylaxis_in_place.apply(current.vte_prophylaxis_in_place),
            medication_changes: self.medication_changes.apply(current.medication_changes),
            no_medication_changes: self.no_medication_changes.apply(current.no_medication_changes),
            plan_and_jobs: self.plan_and_jobs.apply(current.plan_and_jobs),
            escalation_status: self.escalation_status.apply(current.escalation_status),
            senior_review_present: self.senior_review_present.apply(current.senior_review_present),
            estimated_discharge_date: self.estimated_discharge_date.apply(current.estimated_discharge_date),
            discharge_not_estimable: self.discharge_not_estimable.apply(current.discharge_not_estimable),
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
        .prefix("api/ward-round-note/ward_round_notes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
