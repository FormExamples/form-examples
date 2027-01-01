#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::newborn_and_infant_physical_examinations::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub practitioner_name: String,
    pub practitioner_role: String,
    pub examined_at: Option<DateTimeWithTimeZone>,
    pub examination_context: String,
    pub care_setting: String,
    pub baby_identifier: String,
    pub baby_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    pub sex: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub gestational_age_weeks: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub birth_weight_grams: Option<f64>,
    pub breech_presentation: String,
    pub family_history_hip_problems: String,
    #[validate(length(max = TEXT_MAX))]
    pub antenatal_concerns: String,
    pub eyes_red_reflex_right: String,
    pub eyes_red_reflex_left: String,
    pub eyes_appearance: String,
    pub heart_murmur: String,
    pub femoral_pulses_right: String,
    pub femoral_pulses_left: String,
    pub central_cyanosis: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub oxygen_saturation_preductal: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub oxygen_saturation_postductal: Option<f64>,
    pub barlow_test: String,
    pub ortolani_test: String,
    pub hip_abduction: String,
    pub testis_right: String,
    pub testis_left: String,
    pub general_appearance: String,
    pub skin: String,
    pub head_and_fontanelles: String,
    pub face_and_palate: String,
    pub neck_and_clavicles: String,
    pub chest_and_lungs: String,
    pub abdomen: String,
    pub genitalia: String,
    pub anus_and_spine: String,
    pub limbs_and_digits: String,
    pub feet: String,
    pub tone_and_movement: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub weight_grams: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub head_circumference_cm: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub length_cm: Option<f64>,
    pub eyes_result_recorded: String,
    pub heart_result_recorded: String,
    pub hips_result_recorded: String,
    pub testes_result_recorded: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO newborn_and_infant_physical_examinations (patient_id, clinician_id, \
            practitioner_name, practitioner_role, examined_at, examination_context, \
            care_setting, baby_identifier, baby_name, date_of_birth, sex, \
            gestational_age_weeks, birth_weight_grams, breech_presentation, \
            family_history_hip_problems, antenatal_concerns, eyes_red_reflex_right, \
            eyes_red_reflex_left, eyes_appearance, heart_murmur, femoral_pulses_right, \
            femoral_pulses_left, central_cyanosis, oxygen_saturation_preductal, \
            oxygen_saturation_postductal, barlow_test, ortolani_test, hip_abduction, \
            testis_right, testis_left, general_appearance, skin, head_and_fontanelles, \
            face_and_palate, neck_and_clavicles, chest_and_lungs, abdomen, genitalia, \
            anus_and_spine, limbs_and_digits, feet, tone_and_movement, weight_grams, \
            head_circumference_cm, length_cm, eyes_result_recorded, heart_result_recorded, \
            hips_result_recorded, testes_result_recorded, clinical_note) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, \
            $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.practitioner_name)
        .bind(&self.practitioner_role)
        .bind(self.examined_at)
        .bind(&self.examination_context)
        .bind(&self.care_setting)
        .bind(&self.baby_identifier)
        .bind(&self.baby_name)
        .bind(self.date_of_birth)
        .bind(&self.sex)
        .bind(self.gestational_age_weeks)
        .bind(self.birth_weight_grams)
        .bind(&self.breech_presentation)
        .bind(&self.family_history_hip_problems)
        .bind(&self.antenatal_concerns)
        .bind(&self.eyes_red_reflex_right)
        .bind(&self.eyes_red_reflex_left)
        .bind(&self.eyes_appearance)
        .bind(&self.heart_murmur)
        .bind(&self.femoral_pulses_right)
        .bind(&self.femoral_pulses_left)
        .bind(&self.central_cyanosis)
        .bind(self.oxygen_saturation_preductal)
        .bind(self.oxygen_saturation_postductal)
        .bind(&self.barlow_test)
        .bind(&self.ortolani_test)
        .bind(&self.hip_abduction)
        .bind(&self.testis_right)
        .bind(&self.testis_left)
        .bind(&self.general_appearance)
        .bind(&self.skin)
        .bind(&self.head_and_fontanelles)
        .bind(&self.face_and_palate)
        .bind(&self.neck_and_clavicles)
        .bind(&self.chest_and_lungs)
        .bind(&self.abdomen)
        .bind(&self.genitalia)
        .bind(&self.anus_and_spine)
        .bind(&self.limbs_and_digits)
        .bind(&self.feet)
        .bind(&self.tone_and_movement)
        .bind(self.weight_grams)
        .bind(self.head_circumference_cm)
        .bind(self.length_cm)
        .bind(&self.eyes_result_recorded)
        .bind(&self.heart_result_recorded)
        .bind(&self.hips_result_recorded)
        .bind(&self.testes_result_recorded)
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
            "UPDATE newborn_and_infant_physical_examinations SET patient_id = $2, \
            clinician_id = $3, practitioner_name = $4, practitioner_role = $5, \
            examined_at = $6, examination_context = $7, care_setting = $8, \
            baby_identifier = $9, baby_name = $10, date_of_birth = $11, sex = $12, \
            gestational_age_weeks = $13, birth_weight_grams = $14, breech_presentation = \
            $15, family_history_hip_problems = $16, antenatal_concerns = $17, \
            eyes_red_reflex_right = $18, eyes_red_reflex_left = $19, eyes_appearance = \
            $20, heart_murmur = $21, femoral_pulses_right = $22, femoral_pulses_left = \
            $23, central_cyanosis = $24, oxygen_saturation_preductal = $25, \
            oxygen_saturation_postductal = $26, barlow_test = $27, ortolani_test = $28, \
            hip_abduction = $29, testis_right = $30, testis_left = $31, \
            general_appearance = $32, skin = $33, head_and_fontanelles = $34, \
            face_and_palate = $35, neck_and_clavicles = $36, chest_and_lungs = $37, \
            abdomen = $38, genitalia = $39, anus_and_spine = $40, limbs_and_digits = \
            $41, feet = $42, tone_and_movement = $43, weight_grams = $44, \
            head_circumference_cm = $45, length_cm = $46, eyes_result_recorded = $47, \
            heart_result_recorded = $48, hips_result_recorded = $49, \
            testes_result_recorded = $50, clinical_note = $51, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($52::timestamptz IS NULL OR updated_at = $52) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.practitioner_name)
        .bind(&self.practitioner_role)
        .bind(self.examined_at)
        .bind(&self.examination_context)
        .bind(&self.care_setting)
        .bind(&self.baby_identifier)
        .bind(&self.baby_name)
        .bind(self.date_of_birth)
        .bind(&self.sex)
        .bind(self.gestational_age_weeks)
        .bind(self.birth_weight_grams)
        .bind(&self.breech_presentation)
        .bind(&self.family_history_hip_problems)
        .bind(&self.antenatal_concerns)
        .bind(&self.eyes_red_reflex_right)
        .bind(&self.eyes_red_reflex_left)
        .bind(&self.eyes_appearance)
        .bind(&self.heart_murmur)
        .bind(&self.femoral_pulses_right)
        .bind(&self.femoral_pulses_left)
        .bind(&self.central_cyanosis)
        .bind(self.oxygen_saturation_preductal)
        .bind(self.oxygen_saturation_postductal)
        .bind(&self.barlow_test)
        .bind(&self.ortolani_test)
        .bind(&self.hip_abduction)
        .bind(&self.testis_right)
        .bind(&self.testis_left)
        .bind(&self.general_appearance)
        .bind(&self.skin)
        .bind(&self.head_and_fontanelles)
        .bind(&self.face_and_palate)
        .bind(&self.neck_and_clavicles)
        .bind(&self.chest_and_lungs)
        .bind(&self.abdomen)
        .bind(&self.genitalia)
        .bind(&self.anus_and_spine)
        .bind(&self.limbs_and_digits)
        .bind(&self.feet)
        .bind(&self.tone_and_movement)
        .bind(self.weight_grams)
        .bind(self.head_circumference_cm)
        .bind(self.length_cm)
        .bind(&self.eyes_result_recorded)
        .bind(&self.heart_result_recorded)
        .bind(&self.hips_result_recorded)
        .bind(&self.testes_result_recorded)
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
    pub practitioner_name: PatchValue<String>,
    #[serde(default)]
    pub practitioner_role: PatchValue<String>,
    #[serde(default)]
    pub examined_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub examination_context: PatchValue<String>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub baby_identifier: PatchValue<String>,
    #[serde(default)]
    pub baby_name: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub gestational_age_weeks: PatchNullable<f64>,
    #[serde(default)]
    pub birth_weight_grams: PatchNullable<f64>,
    #[serde(default)]
    pub breech_presentation: PatchValue<String>,
    #[serde(default)]
    pub family_history_hip_problems: PatchValue<String>,
    #[serde(default)]
    pub antenatal_concerns: PatchValue<String>,
    #[serde(default)]
    pub eyes_red_reflex_right: PatchValue<String>,
    #[serde(default)]
    pub eyes_red_reflex_left: PatchValue<String>,
    #[serde(default)]
    pub eyes_appearance: PatchValue<String>,
    #[serde(default)]
    pub heart_murmur: PatchValue<String>,
    #[serde(default)]
    pub femoral_pulses_right: PatchValue<String>,
    #[serde(default)]
    pub femoral_pulses_left: PatchValue<String>,
    #[serde(default)]
    pub central_cyanosis: PatchValue<String>,
    #[serde(default)]
    pub oxygen_saturation_preductal: PatchNullable<f64>,
    #[serde(default)]
    pub oxygen_saturation_postductal: PatchNullable<f64>,
    #[serde(default)]
    pub barlow_test: PatchValue<String>,
    #[serde(default)]
    pub ortolani_test: PatchValue<String>,
    #[serde(default)]
    pub hip_abduction: PatchValue<String>,
    #[serde(default)]
    pub testis_right: PatchValue<String>,
    #[serde(default)]
    pub testis_left: PatchValue<String>,
    #[serde(default)]
    pub general_appearance: PatchValue<String>,
    #[serde(default)]
    pub skin: PatchValue<String>,
    #[serde(default)]
    pub head_and_fontanelles: PatchValue<String>,
    #[serde(default)]
    pub face_and_palate: PatchValue<String>,
    #[serde(default)]
    pub neck_and_clavicles: PatchValue<String>,
    #[serde(default)]
    pub chest_and_lungs: PatchValue<String>,
    #[serde(default)]
    pub abdomen: PatchValue<String>,
    #[serde(default)]
    pub genitalia: PatchValue<String>,
    #[serde(default)]
    pub anus_and_spine: PatchValue<String>,
    #[serde(default)]
    pub limbs_and_digits: PatchValue<String>,
    #[serde(default)]
    pub feet: PatchValue<String>,
    #[serde(default)]
    pub tone_and_movement: PatchValue<String>,
    #[serde(default)]
    pub weight_grams: PatchNullable<f64>,
    #[serde(default)]
    pub head_circumference_cm: PatchNullable<f64>,
    #[serde(default)]
    pub length_cm: PatchNullable<f64>,
    #[serde(default)]
    pub eyes_result_recorded: PatchValue<String>,
    #[serde(default)]
    pub heart_result_recorded: PatchValue<String>,
    #[serde(default)]
    pub hips_result_recorded: PatchValue<String>,
    #[serde(default)]
    pub testes_result_recorded: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            practitioner_name: self.practitioner_name.apply(current.practitioner_name),
            practitioner_role: self.practitioner_role.apply(current.practitioner_role),
            examined_at: self.examined_at.apply(current.examined_at),
            examination_context: self.examination_context.apply(current.examination_context),
            care_setting: self.care_setting.apply(current.care_setting),
            baby_identifier: self.baby_identifier.apply(current.baby_identifier),
            baby_name: self.baby_name.apply(current.baby_name),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            sex: self.sex.apply(current.sex),
            gestational_age_weeks: self.gestational_age_weeks.apply(current.gestational_age_weeks),
            birth_weight_grams: self.birth_weight_grams.apply(current.birth_weight_grams),
            breech_presentation: self.breech_presentation.apply(current.breech_presentation),
            family_history_hip_problems: self.family_history_hip_problems.apply(current.family_history_hip_problems),
            antenatal_concerns: self.antenatal_concerns.apply(current.antenatal_concerns),
            eyes_red_reflex_right: self.eyes_red_reflex_right.apply(current.eyes_red_reflex_right),
            eyes_red_reflex_left: self.eyes_red_reflex_left.apply(current.eyes_red_reflex_left),
            eyes_appearance: self.eyes_appearance.apply(current.eyes_appearance),
            heart_murmur: self.heart_murmur.apply(current.heart_murmur),
            femoral_pulses_right: self.femoral_pulses_right.apply(current.femoral_pulses_right),
            femoral_pulses_left: self.femoral_pulses_left.apply(current.femoral_pulses_left),
            central_cyanosis: self.central_cyanosis.apply(current.central_cyanosis),
            oxygen_saturation_preductal: self.oxygen_saturation_preductal.apply(current.oxygen_saturation_preductal),
            oxygen_saturation_postductal: self.oxygen_saturation_postductal.apply(current.oxygen_saturation_postductal),
            barlow_test: self.barlow_test.apply(current.barlow_test),
            ortolani_test: self.ortolani_test.apply(current.ortolani_test),
            hip_abduction: self.hip_abduction.apply(current.hip_abduction),
            testis_right: self.testis_right.apply(current.testis_right),
            testis_left: self.testis_left.apply(current.testis_left),
            general_appearance: self.general_appearance.apply(current.general_appearance),
            skin: self.skin.apply(current.skin),
            head_and_fontanelles: self.head_and_fontanelles.apply(current.head_and_fontanelles),
            face_and_palate: self.face_and_palate.apply(current.face_and_palate),
            neck_and_clavicles: self.neck_and_clavicles.apply(current.neck_and_clavicles),
            chest_and_lungs: self.chest_and_lungs.apply(current.chest_and_lungs),
            abdomen: self.abdomen.apply(current.abdomen),
            genitalia: self.genitalia.apply(current.genitalia),
            anus_and_spine: self.anus_and_spine.apply(current.anus_and_spine),
            limbs_and_digits: self.limbs_and_digits.apply(current.limbs_and_digits),
            feet: self.feet.apply(current.feet),
            tone_and_movement: self.tone_and_movement.apply(current.tone_and_movement),
            weight_grams: self.weight_grams.apply(current.weight_grams),
            head_circumference_cm: self.head_circumference_cm.apply(current.head_circumference_cm),
            length_cm: self.length_cm.apply(current.length_cm),
            eyes_result_recorded: self.eyes_result_recorded.apply(current.eyes_result_recorded),
            heart_result_recorded: self.heart_result_recorded.apply(current.heart_result_recorded),
            hips_result_recorded: self.hips_result_recorded.apply(current.hips_result_recorded),
            testes_result_recorded: self.testes_result_recorded.apply(current.testes_result_recorded),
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
        .prefix("api/newborn-and-infant-physical-examination/newborn_and_infant_physical_examinations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
