#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::emergency_department_triage_notes::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub status: String,
    #[validate(length(max = TEXT_MAX))]
    pub nurse_name: String,
    pub triaged_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub arrival_mode: String,
    pub arrived_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub referral_source: String,
    #[validate(length(max = TEXT_MAX))]
    pub patient_identifier: String,
    pub age_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_complaint: String,
    #[validate(length(max = TEXT_MAX))]
    pub brief_history: String,
    #[validate(length(max = TEXT_MAX))]
    pub symptom_onset: String,
    pub respiratory_rate: Option<i32>,
    pub spo2: Option<i32>,
    pub on_oxygen: String,
    pub systolic_bp: Option<i32>,
    pub pulse: Option<i32>,
    pub consciousness_acvpu: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    pub glasgow_coma_scale: Option<i32>,
    pub pain_score: Option<i32>,
    pub airway_threat: String,
    pub breathing_inadequate: String,
    pub circulation_shock: String,
    pub haemorrhage_major: String,
    pub consciousness_reduced: String,
    pub seizure_active: String,
    pub focal_neurology: String,
    pub sepsis_features: String,
    pub chest_pain_cardiac: String,
    pub stroke_features: String,
    pub paediatric_red_flag: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO emergency_department_triage_notes (patient_id, clinician_id, status, \
            nurse_name, triaged_at, care_setting, arrival_mode, arrived_at, referral_source, \
            patient_identifier, age_band, presenting_complaint, brief_history, symptom_onset, \
            respiratory_rate, spo2, on_oxygen, systolic_bp, pulse, consciousness_acvpu, \
            temperature, glasgow_coma_scale, pain_score, airway_threat, breathing_inadequate, \
            circulation_shock, haemorrhage_major, consciousness_reduced, seizure_active, \
            focal_neurology, sepsis_features, chest_pain_cardiac, stroke_features, \
            paediatric_red_flag, clinical_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, \
            $26, $27, $28, $29, $30, $31, $32, $33, $34, $35) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.nurse_name)
        .bind(self.triaged_at)
        .bind(&self.care_setting)
        .bind(&self.arrival_mode)
        .bind(self.arrived_at)
        .bind(&self.referral_source)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.presenting_complaint)
        .bind(&self.brief_history)
        .bind(&self.symptom_onset)
        .bind(self.respiratory_rate)
        .bind(self.spo2)
        .bind(&self.on_oxygen)
        .bind(self.systolic_bp)
        .bind(self.pulse)
        .bind(&self.consciousness_acvpu)
        .bind(self.temperature)
        .bind(self.glasgow_coma_scale)
        .bind(self.pain_score)
        .bind(&self.airway_threat)
        .bind(&self.breathing_inadequate)
        .bind(&self.circulation_shock)
        .bind(&self.haemorrhage_major)
        .bind(&self.consciousness_reduced)
        .bind(&self.seizure_active)
        .bind(&self.focal_neurology)
        .bind(&self.sepsis_features)
        .bind(&self.chest_pain_cardiac)
        .bind(&self.stroke_features)
        .bind(&self.paediatric_red_flag)
        .bind(&self.clinical_notes)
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
            "UPDATE emergency_department_triage_notes SET patient_id = $2, clinician_id = \
            $3, status = $4, nurse_name = $5, triaged_at = $6, care_setting = $7, \
            arrival_mode = $8, arrived_at = $9, referral_source = $10, \
            patient_identifier = $11, age_band = $12, presenting_complaint = $13, \
            brief_history = $14, symptom_onset = $15, respiratory_rate = $16, spo2 = \
            $17, on_oxygen = $18, systolic_bp = $19, pulse = $20, consciousness_acvpu = \
            $21, temperature = $22, glasgow_coma_scale = $23, pain_score = $24, \
            airway_threat = $25, breathing_inadequate = $26, circulation_shock = $27, \
            haemorrhage_major = $28, consciousness_reduced = $29, seizure_active = $30, \
            focal_neurology = $31, sepsis_features = $32, chest_pain_cardiac = $33, \
            stroke_features = $34, paediatric_red_flag = $35, clinical_notes = $36, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($37::timestamptz IS NULL OR updated_at = $37) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.nurse_name)
        .bind(self.triaged_at)
        .bind(&self.care_setting)
        .bind(&self.arrival_mode)
        .bind(self.arrived_at)
        .bind(&self.referral_source)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.presenting_complaint)
        .bind(&self.brief_history)
        .bind(&self.symptom_onset)
        .bind(self.respiratory_rate)
        .bind(self.spo2)
        .bind(&self.on_oxygen)
        .bind(self.systolic_bp)
        .bind(self.pulse)
        .bind(&self.consciousness_acvpu)
        .bind(self.temperature)
        .bind(self.glasgow_coma_scale)
        .bind(self.pain_score)
        .bind(&self.airway_threat)
        .bind(&self.breathing_inadequate)
        .bind(&self.circulation_shock)
        .bind(&self.haemorrhage_major)
        .bind(&self.consciousness_reduced)
        .bind(&self.seizure_active)
        .bind(&self.focal_neurology)
        .bind(&self.sepsis_features)
        .bind(&self.chest_pain_cardiac)
        .bind(&self.stroke_features)
        .bind(&self.paediatric_red_flag)
        .bind(&self.clinical_notes)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub nurse_name: PatchValue<String>,
    #[serde(default)]
    pub triaged_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub arrival_mode: PatchValue<String>,
    #[serde(default)]
    pub arrived_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub referral_source: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub brief_history: PatchValue<String>,
    #[serde(default)]
    pub symptom_onset: PatchValue<String>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub spo2: PatchNullable<i32>,
    #[serde(default)]
    pub on_oxygen: PatchValue<String>,
    #[serde(default)]
    pub systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub pulse: PatchNullable<i32>,
    #[serde(default)]
    pub consciousness_acvpu: PatchValue<String>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub glasgow_coma_scale: PatchNullable<i32>,
    #[serde(default)]
    pub pain_score: PatchNullable<i32>,
    #[serde(default)]
    pub airway_threat: PatchValue<String>,
    #[serde(default)]
    pub breathing_inadequate: PatchValue<String>,
    #[serde(default)]
    pub circulation_shock: PatchValue<String>,
    #[serde(default)]
    pub haemorrhage_major: PatchValue<String>,
    #[serde(default)]
    pub consciousness_reduced: PatchValue<String>,
    #[serde(default)]
    pub seizure_active: PatchValue<String>,
    #[serde(default)]
    pub focal_neurology: PatchValue<String>,
    #[serde(default)]
    pub sepsis_features: PatchValue<String>,
    #[serde(default)]
    pub chest_pain_cardiac: PatchValue<String>,
    #[serde(default)]
    pub stroke_features: PatchValue<String>,
    #[serde(default)]
    pub paediatric_red_flag: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            nurse_name: self.nurse_name.apply(current.nurse_name),
            triaged_at: self.triaged_at.apply(current.triaged_at),
            care_setting: self.care_setting.apply(current.care_setting),
            arrival_mode: self.arrival_mode.apply(current.arrival_mode),
            arrived_at: self.arrived_at.apply(current.arrived_at),
            referral_source: self.referral_source.apply(current.referral_source),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            presenting_complaint: self.presenting_complaint.apply(current.presenting_complaint),
            brief_history: self.brief_history.apply(current.brief_history),
            symptom_onset: self.symptom_onset.apply(current.symptom_onset),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            spo2: self.spo2.apply(current.spo2),
            on_oxygen: self.on_oxygen.apply(current.on_oxygen),
            systolic_bp: self.systolic_bp.apply(current.systolic_bp),
            pulse: self.pulse.apply(current.pulse),
            consciousness_acvpu: self.consciousness_acvpu.apply(current.consciousness_acvpu),
            temperature: self.temperature.apply(current.temperature),
            glasgow_coma_scale: self.glasgow_coma_scale.apply(current.glasgow_coma_scale),
            pain_score: self.pain_score.apply(current.pain_score),
            airway_threat: self.airway_threat.apply(current.airway_threat),
            breathing_inadequate: self.breathing_inadequate.apply(current.breathing_inadequate),
            circulation_shock: self.circulation_shock.apply(current.circulation_shock),
            haemorrhage_major: self.haemorrhage_major.apply(current.haemorrhage_major),
            consciousness_reduced: self.consciousness_reduced.apply(current.consciousness_reduced),
            seizure_active: self.seizure_active.apply(current.seizure_active),
            focal_neurology: self.focal_neurology.apply(current.focal_neurology),
            sepsis_features: self.sepsis_features.apply(current.sepsis_features),
            chest_pain_cardiac: self.chest_pain_cardiac.apply(current.chest_pain_cardiac),
            stroke_features: self.stroke_features.apply(current.stroke_features),
            paediatric_red_flag: self.paediatric_red_flag.apply(current.paediatric_red_flag),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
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
        .prefix("api/emergency-department-triage-note/emergency_department_triage_notes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
