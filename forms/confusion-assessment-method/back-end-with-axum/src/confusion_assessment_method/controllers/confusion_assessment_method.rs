#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::confusion_assessment_methods::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub assessor_name: String,
    pub assessor_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub ward_unit: String,
    pub cam_variant: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub cognitive_baseline: String,
    pub collateral_source: String,
    pub feature_acute_onset_fluctuating: String,
    pub onset_timing: String,
    pub feature_inattention: String,
    pub attention_test: String,
    pub feature_disorganised_thinking: String,
    pub feature_altered_consciousness: String,
    pub consciousness_level: String,
    pub rass_score: Option<i32>,
    pub motoric_subtype: String,
    pub hallucinations: bool,
    pub delusions: bool,
    pub sleep_wake_disturbance: bool,
    pub deliriogenic_medication: bool,
    #[validate(length(max = TEXT_MAX))]
    pub deliriogenic_medication_detail: String,
    #[validate(length(max = TEXT_MAX))]
    pub suspected_precipitants: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommended_actions: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO confusion_assessment_methods (patient_id, clinician_id, \
            assessor_name, assessor_role, assessed_at, ward_unit, cam_variant, \
            patient_identifier, age_band, sex, cognitive_baseline, collateral_source, \
            feature_acute_onset_fluctuating, onset_timing, feature_inattention, \
            attention_test, feature_disorganised_thinking, feature_altered_consciousness, \
            consciousness_level, rass_score, motoric_subtype, hallucinations, delusions, \
            sleep_wake_disturbance, deliriogenic_medication, deliriogenic_medication_detail, \
            suspected_precipitants, recommended_actions, clinical_note) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21, $22, $23, $24, $25, $26, $27, $28, $29) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(self.assessed_at)
        .bind(&self.ward_unit)
        .bind(&self.cam_variant)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.cognitive_baseline)
        .bind(&self.collateral_source)
        .bind(&self.feature_acute_onset_fluctuating)
        .bind(&self.onset_timing)
        .bind(&self.feature_inattention)
        .bind(&self.attention_test)
        .bind(&self.feature_disorganised_thinking)
        .bind(&self.feature_altered_consciousness)
        .bind(&self.consciousness_level)
        .bind(self.rass_score)
        .bind(&self.motoric_subtype)
        .bind(self.hallucinations)
        .bind(self.delusions)
        .bind(self.sleep_wake_disturbance)
        .bind(self.deliriogenic_medication)
        .bind(&self.deliriogenic_medication_detail)
        .bind(&self.suspected_precipitants)
        .bind(&self.recommended_actions)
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
            "UPDATE confusion_assessment_methods SET patient_id = $2, clinician_id = $3, \
            assessor_name = $4, assessor_role = $5, assessed_at = $6, ward_unit = $7, \
            cam_variant = $8, patient_identifier = $9, age_band = $10, sex = $11, \
            cognitive_baseline = $12, collateral_source = $13, \
            feature_acute_onset_fluctuating = $14, onset_timing = $15, \
            feature_inattention = $16, attention_test = $17, \
            feature_disorganised_thinking = $18, feature_altered_consciousness = $19, \
            consciousness_level = $20, rass_score = $21, motoric_subtype = $22, \
            hallucinations = $23, delusions = $24, sleep_wake_disturbance = $25, \
            deliriogenic_medication = $26, deliriogenic_medication_detail = $27, \
            suspected_precipitants = $28, recommended_actions = $29, clinical_note = \
            $30, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($31::timestamptz IS NULL OR updated_at = $31) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(self.assessed_at)
        .bind(&self.ward_unit)
        .bind(&self.cam_variant)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.cognitive_baseline)
        .bind(&self.collateral_source)
        .bind(&self.feature_acute_onset_fluctuating)
        .bind(&self.onset_timing)
        .bind(&self.feature_inattention)
        .bind(&self.attention_test)
        .bind(&self.feature_disorganised_thinking)
        .bind(&self.feature_altered_consciousness)
        .bind(&self.consciousness_level)
        .bind(self.rass_score)
        .bind(&self.motoric_subtype)
        .bind(self.hallucinations)
        .bind(self.delusions)
        .bind(self.sleep_wake_disturbance)
        .bind(self.deliriogenic_medication)
        .bind(&self.deliriogenic_medication_detail)
        .bind(&self.suspected_precipitants)
        .bind(&self.recommended_actions)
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
    pub assessor_name: PatchValue<String>,
    #[serde(default)]
    pub assessor_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub ward_unit: PatchValue<String>,
    #[serde(default)]
    pub cam_variant: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub cognitive_baseline: PatchValue<String>,
    #[serde(default)]
    pub collateral_source: PatchValue<String>,
    #[serde(default)]
    pub feature_acute_onset_fluctuating: PatchValue<String>,
    #[serde(default)]
    pub onset_timing: PatchValue<String>,
    #[serde(default)]
    pub feature_inattention: PatchValue<String>,
    #[serde(default)]
    pub attention_test: PatchValue<String>,
    #[serde(default)]
    pub feature_disorganised_thinking: PatchValue<String>,
    #[serde(default)]
    pub feature_altered_consciousness: PatchValue<String>,
    #[serde(default)]
    pub consciousness_level: PatchValue<String>,
    #[serde(default)]
    pub rass_score: PatchNullable<i32>,
    #[serde(default)]
    pub motoric_subtype: PatchValue<String>,
    #[serde(default)]
    pub hallucinations: PatchValue<bool>,
    #[serde(default)]
    pub delusions: PatchValue<bool>,
    #[serde(default)]
    pub sleep_wake_disturbance: PatchValue<bool>,
    #[serde(default)]
    pub deliriogenic_medication: PatchValue<bool>,
    #[serde(default)]
    pub deliriogenic_medication_detail: PatchValue<String>,
    #[serde(default)]
    pub suspected_precipitants: PatchValue<String>,
    #[serde(default)]
    pub recommended_actions: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            assessor_name: self.assessor_name.apply(current.assessor_name),
            assessor_role: self.assessor_role.apply(current.assessor_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            ward_unit: self.ward_unit.apply(current.ward_unit),
            cam_variant: self.cam_variant.apply(current.cam_variant),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            cognitive_baseline: self.cognitive_baseline.apply(current.cognitive_baseline),
            collateral_source: self.collateral_source.apply(current.collateral_source),
            feature_acute_onset_fluctuating: self.feature_acute_onset_fluctuating.apply(current.feature_acute_onset_fluctuating),
            onset_timing: self.onset_timing.apply(current.onset_timing),
            feature_inattention: self.feature_inattention.apply(current.feature_inattention),
            attention_test: self.attention_test.apply(current.attention_test),
            feature_disorganised_thinking: self.feature_disorganised_thinking.apply(current.feature_disorganised_thinking),
            feature_altered_consciousness: self.feature_altered_consciousness.apply(current.feature_altered_consciousness),
            consciousness_level: self.consciousness_level.apply(current.consciousness_level),
            rass_score: self.rass_score.apply(current.rass_score),
            motoric_subtype: self.motoric_subtype.apply(current.motoric_subtype),
            hallucinations: self.hallucinations.apply(current.hallucinations),
            delusions: self.delusions.apply(current.delusions),
            sleep_wake_disturbance: self.sleep_wake_disturbance.apply(current.sleep_wake_disturbance),
            deliriogenic_medication: self.deliriogenic_medication.apply(current.deliriogenic_medication),
            deliriogenic_medication_detail: self.deliriogenic_medication_detail.apply(current.deliriogenic_medication_detail),
            suspected_precipitants: self.suspected_precipitants.apply(current.suspected_precipitants),
            recommended_actions: self.recommended_actions.apply(current.recommended_actions),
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
        .prefix("api/confusion-assessment-method/confusion_assessment_methods/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
