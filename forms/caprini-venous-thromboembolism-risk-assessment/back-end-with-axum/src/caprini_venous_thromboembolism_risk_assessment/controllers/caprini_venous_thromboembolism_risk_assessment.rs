#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::caprini_venous_thromboembolism_risk_assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub clinician_name: String,
    pub clinician_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub admission_type: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub minor_surgery: String,
    pub recent_major_surgery: String,
    pub varicose_veins: String,
    pub inflammatory_bowel_disease: String,
    pub swollen_legs: String,
    pub obesity: String,
    pub acute_myocardial_infarction: String,
    pub congestive_heart_failure: String,
    pub sepsis: String,
    pub serious_lung_disease: String,
    pub abnormal_pulmonary_function: String,
    pub medical_patient_bed_rest: String,
    pub oral_contraceptive_or_hrt: String,
    pub pregnancy_or_postpartum: String,
    pub adverse_pregnancy_history: String,
    pub arthroscopic_surgery: String,
    pub major_open_surgery: String,
    pub laparoscopic_surgery: String,
    pub malignancy: String,
    pub confined_to_bed: String,
    pub immobilising_cast: String,
    pub central_venous_access: String,
    pub history_of_vte: String,
    pub family_history_of_thrombosis: String,
    pub factor_v_leiden: String,
    pub prothrombin_20210a: String,
    pub lupus_anticoagulant: String,
    pub anticardiolipin_antibodies: String,
    pub elevated_homocysteine: String,
    pub heparin_induced_thrombocytopenia: String,
    pub other_thrombophilia: String,
    pub stroke: String,
    pub elective_arthroplasty: String,
    pub hip_pelvis_leg_fracture: String,
    pub acute_spinal_cord_injury: String,
    pub multiple_trauma: String,
    pub high_bleeding_risk: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO caprini_venous_thromboembolism_risk_assessments (clinician_name, \
            clinician_role, assessed_at, care_setting, admission_type, patient_identifier, \
            age_band, sex, minor_surgery, recent_major_surgery, varicose_veins, \
            inflammatory_bowel_disease, swollen_legs, obesity, acute_myocardial_infarction, \
            congestive_heart_failure, sepsis, serious_lung_disease, \
            abnormal_pulmonary_function, medical_patient_bed_rest, oral_contraceptive_or_hrt, \
            pregnancy_or_postpartum, adverse_pregnancy_history, arthroscopic_surgery, \
            major_open_surgery, laparoscopic_surgery, malignancy, confined_to_bed, \
            immobilising_cast, central_venous_access, history_of_vte, \
            family_history_of_thrombosis, factor_v_leiden, prothrombin_20210a, \
            lupus_anticoagulant, anticardiolipin_antibodies, elevated_homocysteine, \
            heparin_induced_thrombocytopenia, other_thrombophilia, stroke, \
            elective_arthroplasty, hip_pelvis_leg_fracture, acute_spinal_cord_injury, \
            multiple_trauma, high_bleeding_risk, clinical_note, patient_id, clinician_id) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, \
            $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, \
            $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48) \
            RETURNING *",
        )
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.admission_type)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.minor_surgery)
        .bind(&self.recent_major_surgery)
        .bind(&self.varicose_veins)
        .bind(&self.inflammatory_bowel_disease)
        .bind(&self.swollen_legs)
        .bind(&self.obesity)
        .bind(&self.acute_myocardial_infarction)
        .bind(&self.congestive_heart_failure)
        .bind(&self.sepsis)
        .bind(&self.serious_lung_disease)
        .bind(&self.abnormal_pulmonary_function)
        .bind(&self.medical_patient_bed_rest)
        .bind(&self.oral_contraceptive_or_hrt)
        .bind(&self.pregnancy_or_postpartum)
        .bind(&self.adverse_pregnancy_history)
        .bind(&self.arthroscopic_surgery)
        .bind(&self.major_open_surgery)
        .bind(&self.laparoscopic_surgery)
        .bind(&self.malignancy)
        .bind(&self.confined_to_bed)
        .bind(&self.immobilising_cast)
        .bind(&self.central_venous_access)
        .bind(&self.history_of_vte)
        .bind(&self.family_history_of_thrombosis)
        .bind(&self.factor_v_leiden)
        .bind(&self.prothrombin_20210a)
        .bind(&self.lupus_anticoagulant)
        .bind(&self.anticardiolipin_antibodies)
        .bind(&self.elevated_homocysteine)
        .bind(&self.heparin_induced_thrombocytopenia)
        .bind(&self.other_thrombophilia)
        .bind(&self.stroke)
        .bind(&self.elective_arthroplasty)
        .bind(&self.hip_pelvis_leg_fracture)
        .bind(&self.acute_spinal_cord_injury)
        .bind(&self.multiple_trauma)
        .bind(&self.high_bleeding_risk)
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
            "UPDATE caprini_venous_thromboembolism_risk_assessments SET clinician_name = \
            $2, clinician_role = $3, assessed_at = $4, care_setting = $5, admission_type \
            = $6, patient_identifier = $7, age_band = $8, sex = $9, minor_surgery = $10, \
            recent_major_surgery = $11, varicose_veins = $12, inflammatory_bowel_disease \
            = $13, swollen_legs = $14, obesity = $15, acute_myocardial_infarction = $16, \
            congestive_heart_failure = $17, sepsis = $18, serious_lung_disease = $19, \
            abnormal_pulmonary_function = $20, medical_patient_bed_rest = $21, \
            oral_contraceptive_or_hrt = $22, pregnancy_or_postpartum = $23, \
            adverse_pregnancy_history = $24, arthroscopic_surgery = $25, \
            major_open_surgery = $26, laparoscopic_surgery = $27, malignancy = $28, \
            confined_to_bed = $29, immobilising_cast = $30, central_venous_access = $31, \
            history_of_vte = $32, family_history_of_thrombosis = $33, factor_v_leiden = \
            $34, prothrombin_20210a = $35, lupus_anticoagulant = $36, \
            anticardiolipin_antibodies = $37, elevated_homocysteine = $38, \
            heparin_induced_thrombocytopenia = $39, other_thrombophilia = $40, stroke = \
            $41, elective_arthroplasty = $42, hip_pelvis_leg_fracture = $43, \
            acute_spinal_cord_injury = $44, multiple_trauma = $45, high_bleeding_risk = \
            $46, clinical_note = $47, patient_id = $48, clinician_id = $49, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($50::timestamptz IS NULL OR updated_at = $50) RETURNING *",
        )
        .bind(id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.admission_type)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.minor_surgery)
        .bind(&self.recent_major_surgery)
        .bind(&self.varicose_veins)
        .bind(&self.inflammatory_bowel_disease)
        .bind(&self.swollen_legs)
        .bind(&self.obesity)
        .bind(&self.acute_myocardial_infarction)
        .bind(&self.congestive_heart_failure)
        .bind(&self.sepsis)
        .bind(&self.serious_lung_disease)
        .bind(&self.abnormal_pulmonary_function)
        .bind(&self.medical_patient_bed_rest)
        .bind(&self.oral_contraceptive_or_hrt)
        .bind(&self.pregnancy_or_postpartum)
        .bind(&self.adverse_pregnancy_history)
        .bind(&self.arthroscopic_surgery)
        .bind(&self.major_open_surgery)
        .bind(&self.laparoscopic_surgery)
        .bind(&self.malignancy)
        .bind(&self.confined_to_bed)
        .bind(&self.immobilising_cast)
        .bind(&self.central_venous_access)
        .bind(&self.history_of_vte)
        .bind(&self.family_history_of_thrombosis)
        .bind(&self.factor_v_leiden)
        .bind(&self.prothrombin_20210a)
        .bind(&self.lupus_anticoagulant)
        .bind(&self.anticardiolipin_antibodies)
        .bind(&self.elevated_homocysteine)
        .bind(&self.heparin_induced_thrombocytopenia)
        .bind(&self.other_thrombophilia)
        .bind(&self.stroke)
        .bind(&self.elective_arthroplasty)
        .bind(&self.hip_pelvis_leg_fracture)
        .bind(&self.acute_spinal_cord_injury)
        .bind(&self.multiple_trauma)
        .bind(&self.high_bleeding_risk)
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
    pub clinician_name: PatchValue<String>,
    #[serde(default)]
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub admission_type: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub minor_surgery: PatchValue<String>,
    #[serde(default)]
    pub recent_major_surgery: PatchValue<String>,
    #[serde(default)]
    pub varicose_veins: PatchValue<String>,
    #[serde(default)]
    pub inflammatory_bowel_disease: PatchValue<String>,
    #[serde(default)]
    pub swollen_legs: PatchValue<String>,
    #[serde(default)]
    pub obesity: PatchValue<String>,
    #[serde(default)]
    pub acute_myocardial_infarction: PatchValue<String>,
    #[serde(default)]
    pub congestive_heart_failure: PatchValue<String>,
    #[serde(default)]
    pub sepsis: PatchValue<String>,
    #[serde(default)]
    pub serious_lung_disease: PatchValue<String>,
    #[serde(default)]
    pub abnormal_pulmonary_function: PatchValue<String>,
    #[serde(default)]
    pub medical_patient_bed_rest: PatchValue<String>,
    #[serde(default)]
    pub oral_contraceptive_or_hrt: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_or_postpartum: PatchValue<String>,
    #[serde(default)]
    pub adverse_pregnancy_history: PatchValue<String>,
    #[serde(default)]
    pub arthroscopic_surgery: PatchValue<String>,
    #[serde(default)]
    pub major_open_surgery: PatchValue<String>,
    #[serde(default)]
    pub laparoscopic_surgery: PatchValue<String>,
    #[serde(default)]
    pub malignancy: PatchValue<String>,
    #[serde(default)]
    pub confined_to_bed: PatchValue<String>,
    #[serde(default)]
    pub immobilising_cast: PatchValue<String>,
    #[serde(default)]
    pub central_venous_access: PatchValue<String>,
    #[serde(default)]
    pub history_of_vte: PatchValue<String>,
    #[serde(default)]
    pub family_history_of_thrombosis: PatchValue<String>,
    #[serde(default)]
    pub factor_v_leiden: PatchValue<String>,
    #[serde(default)]
    pub prothrombin_20210a: PatchValue<String>,
    #[serde(default)]
    pub lupus_anticoagulant: PatchValue<String>,
    #[serde(default)]
    pub anticardiolipin_antibodies: PatchValue<String>,
    #[serde(default)]
    pub elevated_homocysteine: PatchValue<String>,
    #[serde(default)]
    pub heparin_induced_thrombocytopenia: PatchValue<String>,
    #[serde(default)]
    pub other_thrombophilia: PatchValue<String>,
    #[serde(default)]
    pub stroke: PatchValue<String>,
    #[serde(default)]
    pub elective_arthroplasty: PatchValue<String>,
    #[serde(default)]
    pub hip_pelvis_leg_fracture: PatchValue<String>,
    #[serde(default)]
    pub acute_spinal_cord_injury: PatchValue<String>,
    #[serde(default)]
    pub multiple_trauma: PatchValue<String>,
    #[serde(default)]
    pub high_bleeding_risk: PatchValue<String>,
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
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            admission_type: self.admission_type.apply(current.admission_type),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            minor_surgery: self.minor_surgery.apply(current.minor_surgery),
            recent_major_surgery: self.recent_major_surgery.apply(current.recent_major_surgery),
            varicose_veins: self.varicose_veins.apply(current.varicose_veins),
            inflammatory_bowel_disease: self.inflammatory_bowel_disease.apply(current.inflammatory_bowel_disease),
            swollen_legs: self.swollen_legs.apply(current.swollen_legs),
            obesity: self.obesity.apply(current.obesity),
            acute_myocardial_infarction: self.acute_myocardial_infarction.apply(current.acute_myocardial_infarction),
            congestive_heart_failure: self.congestive_heart_failure.apply(current.congestive_heart_failure),
            sepsis: self.sepsis.apply(current.sepsis),
            serious_lung_disease: self.serious_lung_disease.apply(current.serious_lung_disease),
            abnormal_pulmonary_function: self.abnormal_pulmonary_function.apply(current.abnormal_pulmonary_function),
            medical_patient_bed_rest: self.medical_patient_bed_rest.apply(current.medical_patient_bed_rest),
            oral_contraceptive_or_hrt: self.oral_contraceptive_or_hrt.apply(current.oral_contraceptive_or_hrt),
            pregnancy_or_postpartum: self.pregnancy_or_postpartum.apply(current.pregnancy_or_postpartum),
            adverse_pregnancy_history: self.adverse_pregnancy_history.apply(current.adverse_pregnancy_history),
            arthroscopic_surgery: self.arthroscopic_surgery.apply(current.arthroscopic_surgery),
            major_open_surgery: self.major_open_surgery.apply(current.major_open_surgery),
            laparoscopic_surgery: self.laparoscopic_surgery.apply(current.laparoscopic_surgery),
            malignancy: self.malignancy.apply(current.malignancy),
            confined_to_bed: self.confined_to_bed.apply(current.confined_to_bed),
            immobilising_cast: self.immobilising_cast.apply(current.immobilising_cast),
            central_venous_access: self.central_venous_access.apply(current.central_venous_access),
            history_of_vte: self.history_of_vte.apply(current.history_of_vte),
            family_history_of_thrombosis: self.family_history_of_thrombosis.apply(current.family_history_of_thrombosis),
            factor_v_leiden: self.factor_v_leiden.apply(current.factor_v_leiden),
            prothrombin_20210a: self.prothrombin_20210a.apply(current.prothrombin_20210a),
            lupus_anticoagulant: self.lupus_anticoagulant.apply(current.lupus_anticoagulant),
            anticardiolipin_antibodies: self.anticardiolipin_antibodies.apply(current.anticardiolipin_antibodies),
            elevated_homocysteine: self.elevated_homocysteine.apply(current.elevated_homocysteine),
            heparin_induced_thrombocytopenia: self.heparin_induced_thrombocytopenia.apply(current.heparin_induced_thrombocytopenia),
            other_thrombophilia: self.other_thrombophilia.apply(current.other_thrombophilia),
            stroke: self.stroke.apply(current.stroke),
            elective_arthroplasty: self.elective_arthroplasty.apply(current.elective_arthroplasty),
            hip_pelvis_leg_fracture: self.hip_pelvis_leg_fracture.apply(current.hip_pelvis_leg_fracture),
            acute_spinal_cord_injury: self.acute_spinal_cord_injury.apply(current.acute_spinal_cord_injury),
            multiple_trauma: self.multiple_trauma.apply(current.multiple_trauma),
            high_bleeding_risk: self.high_bleeding_risk.apply(current.high_bleeding_risk),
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
        .prefix("api/caprini-venous-thromboembolism-risk-assessment/caprini_venous_thromboembolism_risk_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
