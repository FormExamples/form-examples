#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::soap_notes::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub encountered_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub encounter_type: String,
    pub clinician_role: String,
    pub patient_identifier: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub history_of_presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_reported_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub relevant_history: String,
    pub red_flag_symptoms: String,
    #[validate(length(max = TEXT_MAX))]
    pub examination_findings: String,
    #[validate(length(max = TEXT_MAX))]
    pub vital_signs: String,
    pub abnormal_vitals_present: String,
    #[validate(length(max = TEXT_MAX))]
    pub investigation_results: String,
    #[validate(length(max = TEXT_MAX))]
    pub primary_diagnosis: String,
    #[validate(length(max = TEXT_MAX))]
    pub problem_list: String,
    #[validate(length(max = TEXT_MAX))]
    pub differential: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_impression: String,
    #[validate(length(max = TEXT_MAX))]
    pub investigations_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub treatment_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub referrals: String,
    #[validate(length(max = TEXT_MAX))]
    pub follow_up: String,
    #[validate(length(max = TEXT_MAX))]
    pub safety_netting: String,
    pub managed_at_home: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO soap_notes (encountered_at, care_setting, encounter_type, \
            clinician_role, patient_identifier, presenting_complaint, \
            history_of_presenting_complaint, patient_reported_symptoms, relevant_history, \
            red_flag_symptoms, examination_findings, vital_signs, abnormal_vitals_present, \
            investigation_results, primary_diagnosis, problem_list, differential, \
            clinical_impression, investigations_plan, treatment_plan, referrals, follow_up, \
            safety_netting, managed_at_home, clinical_note, patient_id, clinician_id) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, \
            $19, $20, $21, $22, $23, $24, $25, $26, $27) RETURNING *",
        )
        .bind(self.encountered_at)
        .bind(&self.care_setting)
        .bind(&self.encounter_type)
        .bind(&self.clinician_role)
        .bind(&self.patient_identifier)
        .bind(&self.presenting_complaint)
        .bind(&self.history_of_presenting_complaint)
        .bind(&self.patient_reported_symptoms)
        .bind(&self.relevant_history)
        .bind(&self.red_flag_symptoms)
        .bind(&self.examination_findings)
        .bind(&self.vital_signs)
        .bind(&self.abnormal_vitals_present)
        .bind(&self.investigation_results)
        .bind(&self.primary_diagnosis)
        .bind(&self.problem_list)
        .bind(&self.differential)
        .bind(&self.clinical_impression)
        .bind(&self.investigations_plan)
        .bind(&self.treatment_plan)
        .bind(&self.referrals)
        .bind(&self.follow_up)
        .bind(&self.safety_netting)
        .bind(&self.managed_at_home)
        .bind(&self.clinical_note)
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
            "UPDATE soap_notes SET encountered_at = $2, care_setting = $3, encounter_type \
            = $4, clinician_role = $5, patient_identifier = $6, presenting_complaint = \
            $7, history_of_presenting_complaint = $8, patient_reported_symptoms = $9, \
            relevant_history = $10, red_flag_symptoms = $11, examination_findings = $12, \
            vital_signs = $13, abnormal_vitals_present = $14, investigation_results = \
            $15, primary_diagnosis = $16, problem_list = $17, differential = $18, \
            clinical_impression = $19, investigations_plan = $20, treatment_plan = $21, \
            referrals = $22, follow_up = $23, safety_netting = $24, managed_at_home = \
            $25, clinical_note = $26, patient_id = $27, clinician_id = $28, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($29::timestamptz IS NULL OR updated_at = $29) RETURNING *",
        )
        .bind(id)
        .bind(self.encountered_at)
        .bind(&self.care_setting)
        .bind(&self.encounter_type)
        .bind(&self.clinician_role)
        .bind(&self.patient_identifier)
        .bind(&self.presenting_complaint)
        .bind(&self.history_of_presenting_complaint)
        .bind(&self.patient_reported_symptoms)
        .bind(&self.relevant_history)
        .bind(&self.red_flag_symptoms)
        .bind(&self.examination_findings)
        .bind(&self.vital_signs)
        .bind(&self.abnormal_vitals_present)
        .bind(&self.investigation_results)
        .bind(&self.primary_diagnosis)
        .bind(&self.problem_list)
        .bind(&self.differential)
        .bind(&self.clinical_impression)
        .bind(&self.investigations_plan)
        .bind(&self.treatment_plan)
        .bind(&self.referrals)
        .bind(&self.follow_up)
        .bind(&self.safety_netting)
        .bind(&self.managed_at_home)
        .bind(&self.clinical_note)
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
    pub encountered_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub encounter_type: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub history_of_presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub patient_reported_symptoms: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub red_flag_symptoms: PatchValue<String>,
    #[serde(default)]
    pub examination_findings: PatchValue<String>,
    #[serde(default)]
    pub vital_signs: PatchValue<String>,
    #[serde(default)]
    pub abnormal_vitals_present: PatchValue<String>,
    #[serde(default)]
    pub investigation_results: PatchValue<String>,
    #[serde(default)]
    pub primary_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub problem_list: PatchValue<String>,
    #[serde(default)]
    pub differential: PatchValue<String>,
    #[serde(default)]
    pub clinical_impression: PatchValue<String>,
    #[serde(default)]
    pub investigations_plan: PatchValue<String>,
    #[serde(default)]
    pub treatment_plan: PatchValue<String>,
    #[serde(default)]
    pub referrals: PatchValue<String>,
    #[serde(default)]
    pub follow_up: PatchValue<String>,
    #[serde(default)]
    pub safety_netting: PatchValue<String>,
    #[serde(default)]
    pub managed_at_home: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            encountered_at: self.encountered_at.apply(current.encountered_at),
            care_setting: self.care_setting.apply(current.care_setting),
            encounter_type: self.encounter_type.apply(current.encounter_type),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            presenting_complaint: self.presenting_complaint.apply(current.presenting_complaint),
            history_of_presenting_complaint: self.history_of_presenting_complaint.apply(current.history_of_presenting_complaint),
            patient_reported_symptoms: self.patient_reported_symptoms.apply(current.patient_reported_symptoms),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            red_flag_symptoms: self.red_flag_symptoms.apply(current.red_flag_symptoms),
            examination_findings: self.examination_findings.apply(current.examination_findings),
            vital_signs: self.vital_signs.apply(current.vital_signs),
            abnormal_vitals_present: self.abnormal_vitals_present.apply(current.abnormal_vitals_present),
            investigation_results: self.investigation_results.apply(current.investigation_results),
            primary_diagnosis: self.primary_diagnosis.apply(current.primary_diagnosis),
            problem_list: self.problem_list.apply(current.problem_list),
            differential: self.differential.apply(current.differential),
            clinical_impression: self.clinical_impression.apply(current.clinical_impression),
            investigations_plan: self.investigations_plan.apply(current.investigations_plan),
            treatment_plan: self.treatment_plan.apply(current.treatment_plan),
            referrals: self.referrals.apply(current.referrals),
            follow_up: self.follow_up.apply(current.follow_up),
            safety_netting: self.safety_netting.apply(current.safety_netting),
            managed_at_home: self.managed_at_home.apply(current.managed_at_home),
            clinical_note: self.clinical_note.apply(current.clinical_note),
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
        .prefix("api/soap-note/soap_notes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
