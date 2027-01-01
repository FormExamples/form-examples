#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::history_and_physical_examinations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clerked_at: Option<DateTimeWithTimeZone>,
    pub clinician_role: String,
    pub registration_number: String,
    pub care_setting: String,
    pub admission_source: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub history_of_presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub past_medical_surgical_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub drug_history: String,
    pub allergy_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub allergy_detail: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub social_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub systems_review: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    pub heart_rate: Option<i32>,
    pub respiratory_rate: Option<i32>,
    pub systolic_blood_pressure: Option<i32>,
    pub oxygen_saturation: Option<i32>,
    pub consciousness_level: String,
    #[validate(length(max = TEXT_MAX))]
    pub exam_cardiovascular: String,
    #[validate(length(max = TEXT_MAX))]
    pub exam_respiratory: String,
    #[validate(length(max = TEXT_MAX))]
    pub exam_abdominal: String,
    #[validate(length(max = TEXT_MAX))]
    pub exam_neurological: String,
    #[validate(length(max = TEXT_MAX))]
    pub exam_other: String,
    #[validate(length(max = TEXT_MAX))]
    pub investigations: String,
    #[validate(length(max = TEXT_MAX))]
    pub impression: String,
    #[validate(length(max = TEXT_MAX))]
    pub red_flag_findings: String,
    #[validate(length(max = TEXT_MAX))]
    pub management_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO history_and_physical_examinations (patient_id, clinician_id, \
            clerked_at, clinician_role, registration_number, care_setting, admission_source, \
            patient_identifier, age_band, sex, presenting_complaint, \
            history_of_presenting_complaint, past_medical_surgical_history, drug_history, \
            allergy_status, allergy_detail, family_history, social_history, systems_review, \
            temperature, heart_rate, respiratory_rate, systolic_blood_pressure, \
            oxygen_saturation, consciousness_level, exam_cardiovascular, exam_respiratory, \
            exam_abdominal, exam_neurological, exam_other, investigations, impression, \
            red_flag_findings, management_plan, clinical_note) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.clerked_at)
        .bind(&self.clinician_role)
        .bind(&self.registration_number)
        .bind(&self.care_setting)
        .bind(&self.admission_source)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.presenting_complaint)
        .bind(&self.history_of_presenting_complaint)
        .bind(&self.past_medical_surgical_history)
        .bind(&self.drug_history)
        .bind(&self.allergy_status)
        .bind(&self.allergy_detail)
        .bind(&self.family_history)
        .bind(&self.social_history)
        .bind(&self.systems_review)
        .bind(self.temperature)
        .bind(self.heart_rate)
        .bind(self.respiratory_rate)
        .bind(self.systolic_blood_pressure)
        .bind(self.oxygen_saturation)
        .bind(&self.consciousness_level)
        .bind(&self.exam_cardiovascular)
        .bind(&self.exam_respiratory)
        .bind(&self.exam_abdominal)
        .bind(&self.exam_neurological)
        .bind(&self.exam_other)
        .bind(&self.investigations)
        .bind(&self.impression)
        .bind(&self.red_flag_findings)
        .bind(&self.management_plan)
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
            "UPDATE history_and_physical_examinations SET patient_id = $2, clinician_id = \
            $3, clerked_at = $4, clinician_role = $5, registration_number = $6, \
            care_setting = $7, admission_source = $8, patient_identifier = $9, age_band \
            = $10, sex = $11, presenting_complaint = $12, \
            history_of_presenting_complaint = $13, past_medical_surgical_history = $14, \
            drug_history = $15, allergy_status = $16, allergy_detail = $17, \
            family_history = $18, social_history = $19, systems_review = $20, \
            temperature = $21, heart_rate = $22, respiratory_rate = $23, \
            systolic_blood_pressure = $24, oxygen_saturation = $25, consciousness_level \
            = $26, exam_cardiovascular = $27, exam_respiratory = $28, exam_abdominal = \
            $29, exam_neurological = $30, exam_other = $31, investigations = $32, \
            impression = $33, red_flag_findings = $34, management_plan = $35, \
            clinical_note = $36, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($37::timestamptz IS NULL OR updated_at = $37) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.clerked_at)
        .bind(&self.clinician_role)
        .bind(&self.registration_number)
        .bind(&self.care_setting)
        .bind(&self.admission_source)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.presenting_complaint)
        .bind(&self.history_of_presenting_complaint)
        .bind(&self.past_medical_surgical_history)
        .bind(&self.drug_history)
        .bind(&self.allergy_status)
        .bind(&self.allergy_detail)
        .bind(&self.family_history)
        .bind(&self.social_history)
        .bind(&self.systems_review)
        .bind(self.temperature)
        .bind(self.heart_rate)
        .bind(self.respiratory_rate)
        .bind(self.systolic_blood_pressure)
        .bind(self.oxygen_saturation)
        .bind(&self.consciousness_level)
        .bind(&self.exam_cardiovascular)
        .bind(&self.exam_respiratory)
        .bind(&self.exam_abdominal)
        .bind(&self.exam_neurological)
        .bind(&self.exam_other)
        .bind(&self.investigations)
        .bind(&self.impression)
        .bind(&self.red_flag_findings)
        .bind(&self.management_plan)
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
    pub clerked_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub registration_number: PatchValue<String>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub admission_source: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub history_of_presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub past_medical_surgical_history: PatchValue<String>,
    #[serde(default)]
    pub drug_history: PatchValue<String>,
    #[serde(default)]
    pub allergy_status: PatchValue<String>,
    #[serde(default)]
    pub allergy_detail: PatchValue<String>,
    #[serde(default)]
    pub family_history: PatchValue<String>,
    #[serde(default)]
    pub social_history: PatchValue<String>,
    #[serde(default)]
    pub systems_review: PatchValue<String>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub oxygen_saturation: PatchNullable<i32>,
    #[serde(default)]
    pub consciousness_level: PatchValue<String>,
    #[serde(default)]
    pub exam_cardiovascular: PatchValue<String>,
    #[serde(default)]
    pub exam_respiratory: PatchValue<String>,
    #[serde(default)]
    pub exam_abdominal: PatchValue<String>,
    #[serde(default)]
    pub exam_neurological: PatchValue<String>,
    #[serde(default)]
    pub exam_other: PatchValue<String>,
    #[serde(default)]
    pub investigations: PatchValue<String>,
    #[serde(default)]
    pub impression: PatchValue<String>,
    #[serde(default)]
    pub red_flag_findings: PatchValue<String>,
    #[serde(default)]
    pub management_plan: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clerked_at: self.clerked_at.apply(current.clerked_at),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            registration_number: self.registration_number.apply(current.registration_number),
            care_setting: self.care_setting.apply(current.care_setting),
            admission_source: self.admission_source.apply(current.admission_source),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            presenting_complaint: self.presenting_complaint.apply(current.presenting_complaint),
            history_of_presenting_complaint: self.history_of_presenting_complaint.apply(current.history_of_presenting_complaint),
            past_medical_surgical_history: self.past_medical_surgical_history.apply(current.past_medical_surgical_history),
            drug_history: self.drug_history.apply(current.drug_history),
            allergy_status: self.allergy_status.apply(current.allergy_status),
            allergy_detail: self.allergy_detail.apply(current.allergy_detail),
            family_history: self.family_history.apply(current.family_history),
            social_history: self.social_history.apply(current.social_history),
            systems_review: self.systems_review.apply(current.systems_review),
            temperature: self.temperature.apply(current.temperature),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            oxygen_saturation: self.oxygen_saturation.apply(current.oxygen_saturation),
            consciousness_level: self.consciousness_level.apply(current.consciousness_level),
            exam_cardiovascular: self.exam_cardiovascular.apply(current.exam_cardiovascular),
            exam_respiratory: self.exam_respiratory.apply(current.exam_respiratory),
            exam_abdominal: self.exam_abdominal.apply(current.exam_abdominal),
            exam_neurological: self.exam_neurological.apply(current.exam_neurological),
            exam_other: self.exam_other.apply(current.exam_other),
            investigations: self.investigations.apply(current.investigations),
            impression: self.impression.apply(current.impression),
            red_flag_findings: self.red_flag_findings.apply(current.red_flag_findings),
            management_plan: self.management_plan.apply(current.management_plan),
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
        .prefix("api/history-and-physical-examination/history_and_physical_examinations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
