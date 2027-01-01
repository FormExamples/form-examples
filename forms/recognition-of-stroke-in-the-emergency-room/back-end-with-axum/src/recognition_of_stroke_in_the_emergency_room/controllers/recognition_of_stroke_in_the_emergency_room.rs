#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::recognition_of_stroke_in_the_emergency_rooms::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub symptom_onset_at: Option<DateTimeWithTimeZone>,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub blood_glucose: Option<f64>,
    pub hypoglycaemia_corrected: String,
    pub loss_of_consciousness: String,
    pub seizure_activity: String,
    pub facial_weakness: String,
    pub arm_weakness: String,
    pub leg_weakness: String,
    pub speech_disturbance: String,
    pub visual_field_defect: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO recognition_of_stroke_in_the_emergency_rooms (patient_id, \
            clinician_id, clinician_name, clinician_role, assessed_at, care_setting, \
            symptom_onset_at, patient_identifier, age_band, sex, blood_glucose, \
            hypoglycaemia_corrected, loss_of_consciousness, seizure_activity, \
            facial_weakness, arm_weakness, leg_weakness, speech_disturbance, \
            visual_field_defect, clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.symptom_onset_at)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.blood_glucose)
        .bind(&self.hypoglycaemia_corrected)
        .bind(&self.loss_of_consciousness)
        .bind(&self.seizure_activity)
        .bind(&self.facial_weakness)
        .bind(&self.arm_weakness)
        .bind(&self.leg_weakness)
        .bind(&self.speech_disturbance)
        .bind(&self.visual_field_defect)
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
            "UPDATE recognition_of_stroke_in_the_emergency_rooms SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, assessed_at = \
            $6, care_setting = $7, symptom_onset_at = $8, patient_identifier = $9, \
            age_band = $10, sex = $11, blood_glucose = $12, hypoglycaemia_corrected = \
            $13, loss_of_consciousness = $14, seizure_activity = $15, facial_weakness = \
            $16, arm_weakness = $17, leg_weakness = $18, speech_disturbance = $19, \
            visual_field_defect = $20, clinical_note = $21, updated_at = now() WHERE id \
            = $1 AND deleted_at IS NULL AND ($22::timestamptz IS NULL OR updated_at = $22) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.symptom_onset_at)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.blood_glucose)
        .bind(&self.hypoglycaemia_corrected)
        .bind(&self.loss_of_consciousness)
        .bind(&self.seizure_activity)
        .bind(&self.facial_weakness)
        .bind(&self.arm_weakness)
        .bind(&self.leg_weakness)
        .bind(&self.speech_disturbance)
        .bind(&self.visual_field_defect)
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
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub symptom_onset_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub blood_glucose: PatchNullable<f64>,
    #[serde(default)]
    pub hypoglycaemia_corrected: PatchValue<String>,
    #[serde(default)]
    pub loss_of_consciousness: PatchValue<String>,
    #[serde(default)]
    pub seizure_activity: PatchValue<String>,
    #[serde(default)]
    pub facial_weakness: PatchValue<String>,
    #[serde(default)]
    pub arm_weakness: PatchValue<String>,
    #[serde(default)]
    pub leg_weakness: PatchValue<String>,
    #[serde(default)]
    pub speech_disturbance: PatchValue<String>,
    #[serde(default)]
    pub visual_field_defect: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            symptom_onset_at: self.symptom_onset_at.apply(current.symptom_onset_at),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            blood_glucose: self.blood_glucose.apply(current.blood_glucose),
            hypoglycaemia_corrected: self.hypoglycaemia_corrected.apply(current.hypoglycaemia_corrected),
            loss_of_consciousness: self.loss_of_consciousness.apply(current.loss_of_consciousness),
            seizure_activity: self.seizure_activity.apply(current.seizure_activity),
            facial_weakness: self.facial_weakness.apply(current.facial_weakness),
            arm_weakness: self.arm_weakness.apply(current.arm_weakness),
            leg_weakness: self.leg_weakness.apply(current.leg_weakness),
            speech_disturbance: self.speech_disturbance.apply(current.speech_disturbance),
            visual_field_defect: self.visual_field_defect.apply(current.visual_field_defect),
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
        .prefix("api/recognition-of-stroke-in-the-emergency-room/recognition_of_stroke_in_the_emergency_rooms/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
