#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::heart_failure_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
    pub care_setting: String,
    pub review_type: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_review_date: Option<Date>,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub year_of_diagnosis: Option<i32>,
    pub heart_failure_type: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub latest_lvef: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub last_echo_date: Option<Date>,
    pub aetiology: String,
    pub nyha_class: Option<i32>,
    pub breathlessness: String,
    pub orthopnoea: String,
    pub paroxysmal_nocturnal_dyspnoea: String,
    pub fatigue: String,
    pub change_since_last_review: String,
    pub decompensation: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_kg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub weight_change_kg: Option<f64>,
    pub peripheral_oedema: String,
    pub raised_jvp: String,
    pub lung_crackles: String,
    pub systolic_blood_pressure: Option<i32>,
    pub diastolic_blood_pressure: Option<i32>,
    pub heart_rate: Option<i32>,
    pub heart_rhythm: String,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub nt_pro_bnp: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub sodium: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub potassium: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub urea: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub creatinine: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub haemoglobin: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub ferritin: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub transferrin_saturation: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub hba1c: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub bloods_date: Option<Date>,
    pub raas_inhibitor_status: String,
    pub raas_inhibitor_agent: String,
    pub raas_inhibitor_dose: String,
    pub raas_inhibitor_at_target_dose: String,
    pub raas_inhibitor_adherence: String,
    pub beta_blocker_status: String,
    pub beta_blocker_agent: String,
    pub beta_blocker_dose: String,
    pub beta_blocker_at_target_dose: String,
    pub beta_blocker_adherence: String,
    pub mra_status: String,
    pub mra_agent: String,
    pub mra_dose: String,
    pub mra_at_target_dose: String,
    pub mra_adherence: String,
    pub sglt2_inhibitor_status: String,
    pub sglt2_inhibitor_agent: String,
    pub sglt2_inhibitor_dose: String,
    pub sglt2_inhibitor_at_target_dose: String,
    pub sglt2_inhibitor_adherence: String,
    pub loop_diuretic_agent: String,
    pub loop_diuretic_dose: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_medications: String,
    pub icd: String,
    pub crt: String,
    pub pacemaker: String,
    pub device_check_status: String,
    pub influenza_vaccination: String,
    pub pneumococcal_vaccination: String,
    pub covid_vaccination: String,
    pub smoking_status: String,
    pub alcohol_status: String,
    pub daily_weights: String,
    pub self_management_plan: String,
    pub cardiac_rehab: String,
    #[validate(length(max = TEXT_MAX))]
    pub review_context: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO heart_failure_reviews (patient_id, clinician_id, clinician_name, \
            clinician_role, review_date, care_setting, review_type, last_review_date, \
            patient_identifier, age_band, sex, year_of_diagnosis, heart_failure_type, \
            latest_lvef, last_echo_date, aetiology, nyha_class, breathlessness, orthopnoea, \
            paroxysmal_nocturnal_dyspnoea, fatigue, change_since_last_review, decompensation, \
            weight_kg, weight_change_kg, peripheral_oedema, raised_jvp, lung_crackles, \
            systolic_blood_pressure, diastolic_blood_pressure, heart_rate, heart_rhythm, \
            nt_pro_bnp, sodium, potassium, urea, creatinine, egfr, haemoglobin, ferritin, \
            transferrin_saturation, hba1c, bloods_date, raas_inhibitor_status, \
            raas_inhibitor_agent, raas_inhibitor_dose, raas_inhibitor_at_target_dose, \
            raas_inhibitor_adherence, beta_blocker_status, beta_blocker_agent, \
            beta_blocker_dose, beta_blocker_at_target_dose, beta_blocker_adherence, \
            mra_status, mra_agent, mra_dose, mra_at_target_dose, mra_adherence, \
            sglt2_inhibitor_status, sglt2_inhibitor_agent, sglt2_inhibitor_dose, \
            sglt2_inhibitor_at_target_dose, sglt2_inhibitor_adherence, loop_diuretic_agent, \
            loop_diuretic_dose, other_medications, icd, crt, pacemaker, device_check_status, \
            influenza_vaccination, pneumococcal_vaccination, covid_vaccination, \
            smoking_status, alcohol_status, daily_weights, self_management_plan, \
            cardiac_rehab, review_context) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, \
            $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, \
            $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, \
            $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, \
            $75, $76, $77, $78, $79) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.review_date)
        .bind(&self.care_setting)
        .bind(&self.review_type)
        .bind(self.last_review_date)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.year_of_diagnosis)
        .bind(&self.heart_failure_type)
        .bind(self.latest_lvef)
        .bind(self.last_echo_date)
        .bind(&self.aetiology)
        .bind(self.nyha_class)
        .bind(&self.breathlessness)
        .bind(&self.orthopnoea)
        .bind(&self.paroxysmal_nocturnal_dyspnoea)
        .bind(&self.fatigue)
        .bind(&self.change_since_last_review)
        .bind(&self.decompensation)
        .bind(self.weight_kg)
        .bind(self.weight_change_kg)
        .bind(&self.peripheral_oedema)
        .bind(&self.raised_jvp)
        .bind(&self.lung_crackles)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.heart_rate)
        .bind(&self.heart_rhythm)
        .bind(self.nt_pro_bnp)
        .bind(self.sodium)
        .bind(self.potassium)
        .bind(self.urea)
        .bind(self.creatinine)
        .bind(self.egfr)
        .bind(self.haemoglobin)
        .bind(self.ferritin)
        .bind(self.transferrin_saturation)
        .bind(self.hba1c)
        .bind(self.bloods_date)
        .bind(&self.raas_inhibitor_status)
        .bind(&self.raas_inhibitor_agent)
        .bind(&self.raas_inhibitor_dose)
        .bind(&self.raas_inhibitor_at_target_dose)
        .bind(&self.raas_inhibitor_adherence)
        .bind(&self.beta_blocker_status)
        .bind(&self.beta_blocker_agent)
        .bind(&self.beta_blocker_dose)
        .bind(&self.beta_blocker_at_target_dose)
        .bind(&self.beta_blocker_adherence)
        .bind(&self.mra_status)
        .bind(&self.mra_agent)
        .bind(&self.mra_dose)
        .bind(&self.mra_at_target_dose)
        .bind(&self.mra_adherence)
        .bind(&self.sglt2_inhibitor_status)
        .bind(&self.sglt2_inhibitor_agent)
        .bind(&self.sglt2_inhibitor_dose)
        .bind(&self.sglt2_inhibitor_at_target_dose)
        .bind(&self.sglt2_inhibitor_adherence)
        .bind(&self.loop_diuretic_agent)
        .bind(&self.loop_diuretic_dose)
        .bind(&self.other_medications)
        .bind(&self.icd)
        .bind(&self.crt)
        .bind(&self.pacemaker)
        .bind(&self.device_check_status)
        .bind(&self.influenza_vaccination)
        .bind(&self.pneumococcal_vaccination)
        .bind(&self.covid_vaccination)
        .bind(&self.smoking_status)
        .bind(&self.alcohol_status)
        .bind(&self.daily_weights)
        .bind(&self.self_management_plan)
        .bind(&self.cardiac_rehab)
        .bind(&self.review_context)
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
            "UPDATE heart_failure_reviews SET patient_id = $2, clinician_id = $3, \
            clinician_name = $4, clinician_role = $5, review_date = $6, care_setting = \
            $7, review_type = $8, last_review_date = $9, patient_identifier = $10, \
            age_band = $11, sex = $12, year_of_diagnosis = $13, heart_failure_type = \
            $14, latest_lvef = $15, last_echo_date = $16, aetiology = $17, nyha_class = \
            $18, breathlessness = $19, orthopnoea = $20, paroxysmal_nocturnal_dyspnoea = \
            $21, fatigue = $22, change_since_last_review = $23, decompensation = $24, \
            weight_kg = $25, weight_change_kg = $26, peripheral_oedema = $27, raised_jvp \
            = $28, lung_crackles = $29, systolic_blood_pressure = $30, \
            diastolic_blood_pressure = $31, heart_rate = $32, heart_rhythm = $33, \
            nt_pro_bnp = $34, sodium = $35, potassium = $36, urea = $37, creatinine = \
            $38, egfr = $39, haemoglobin = $40, ferritin = $41, transferrin_saturation = \
            $42, hba1c = $43, bloods_date = $44, raas_inhibitor_status = $45, \
            raas_inhibitor_agent = $46, raas_inhibitor_dose = $47, \
            raas_inhibitor_at_target_dose = $48, raas_inhibitor_adherence = $49, \
            beta_blocker_status = $50, beta_blocker_agent = $51, beta_blocker_dose = \
            $52, beta_blocker_at_target_dose = $53, beta_blocker_adherence = $54, \
            mra_status = $55, mra_agent = $56, mra_dose = $57, mra_at_target_dose = $58, \
            mra_adherence = $59, sglt2_inhibitor_status = $60, sglt2_inhibitor_agent = \
            $61, sglt2_inhibitor_dose = $62, sglt2_inhibitor_at_target_dose = $63, \
            sglt2_inhibitor_adherence = $64, loop_diuretic_agent = $65, \
            loop_diuretic_dose = $66, other_medications = $67, icd = $68, crt = $69, \
            pacemaker = $70, device_check_status = $71, influenza_vaccination = $72, \
            pneumococcal_vaccination = $73, covid_vaccination = $74, smoking_status = \
            $75, alcohol_status = $76, daily_weights = $77, self_management_plan = $78, \
            cardiac_rehab = $79, review_context = $80, updated_at = now() WHERE id = $1 \
            AND deleted_at IS NULL AND ($81::timestamptz IS NULL OR updated_at = $81) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.review_date)
        .bind(&self.care_setting)
        .bind(&self.review_type)
        .bind(self.last_review_date)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.year_of_diagnosis)
        .bind(&self.heart_failure_type)
        .bind(self.latest_lvef)
        .bind(self.last_echo_date)
        .bind(&self.aetiology)
        .bind(self.nyha_class)
        .bind(&self.breathlessness)
        .bind(&self.orthopnoea)
        .bind(&self.paroxysmal_nocturnal_dyspnoea)
        .bind(&self.fatigue)
        .bind(&self.change_since_last_review)
        .bind(&self.decompensation)
        .bind(self.weight_kg)
        .bind(self.weight_change_kg)
        .bind(&self.peripheral_oedema)
        .bind(&self.raised_jvp)
        .bind(&self.lung_crackles)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.heart_rate)
        .bind(&self.heart_rhythm)
        .bind(self.nt_pro_bnp)
        .bind(self.sodium)
        .bind(self.potassium)
        .bind(self.urea)
        .bind(self.creatinine)
        .bind(self.egfr)
        .bind(self.haemoglobin)
        .bind(self.ferritin)
        .bind(self.transferrin_saturation)
        .bind(self.hba1c)
        .bind(self.bloods_date)
        .bind(&self.raas_inhibitor_status)
        .bind(&self.raas_inhibitor_agent)
        .bind(&self.raas_inhibitor_dose)
        .bind(&self.raas_inhibitor_at_target_dose)
        .bind(&self.raas_inhibitor_adherence)
        .bind(&self.beta_blocker_status)
        .bind(&self.beta_blocker_agent)
        .bind(&self.beta_blocker_dose)
        .bind(&self.beta_blocker_at_target_dose)
        .bind(&self.beta_blocker_adherence)
        .bind(&self.mra_status)
        .bind(&self.mra_agent)
        .bind(&self.mra_dose)
        .bind(&self.mra_at_target_dose)
        .bind(&self.mra_adherence)
        .bind(&self.sglt2_inhibitor_status)
        .bind(&self.sglt2_inhibitor_agent)
        .bind(&self.sglt2_inhibitor_dose)
        .bind(&self.sglt2_inhibitor_at_target_dose)
        .bind(&self.sglt2_inhibitor_adherence)
        .bind(&self.loop_diuretic_agent)
        .bind(&self.loop_diuretic_dose)
        .bind(&self.other_medications)
        .bind(&self.icd)
        .bind(&self.crt)
        .bind(&self.pacemaker)
        .bind(&self.device_check_status)
        .bind(&self.influenza_vaccination)
        .bind(&self.pneumococcal_vaccination)
        .bind(&self.covid_vaccination)
        .bind(&self.smoking_status)
        .bind(&self.alcohol_status)
        .bind(&self.daily_weights)
        .bind(&self.self_management_plan)
        .bind(&self.cardiac_rehab)
        .bind(&self.review_context)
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
    pub review_date: PatchNullable<Date>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub review_type: PatchValue<String>,
    #[serde(default)]
    pub last_review_date: PatchNullable<Date>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub year_of_diagnosis: PatchNullable<i32>,
    #[serde(default)]
    pub heart_failure_type: PatchValue<String>,
    #[serde(default)]
    pub latest_lvef: PatchNullable<f64>,
    #[serde(default)]
    pub last_echo_date: PatchNullable<Date>,
    #[serde(default)]
    pub aetiology: PatchValue<String>,
    #[serde(default)]
    pub nyha_class: PatchNullable<i32>,
    #[serde(default)]
    pub breathlessness: PatchValue<String>,
    #[serde(default)]
    pub orthopnoea: PatchValue<String>,
    #[serde(default)]
    pub paroxysmal_nocturnal_dyspnoea: PatchValue<String>,
    #[serde(default)]
    pub fatigue: PatchValue<String>,
    #[serde(default)]
    pub change_since_last_review: PatchValue<String>,
    #[serde(default)]
    pub decompensation: PatchValue<String>,
    #[serde(default)]
    pub weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub weight_change_kg: PatchNullable<f64>,
    #[serde(default)]
    pub peripheral_oedema: PatchValue<String>,
    #[serde(default)]
    pub raised_jvp: PatchValue<String>,
    #[serde(default)]
    pub lung_crackles: PatchValue<String>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rhythm: PatchValue<String>,
    #[serde(default)]
    pub nt_pro_bnp: PatchNullable<f64>,
    #[serde(default)]
    pub sodium: PatchNullable<f64>,
    #[serde(default)]
    pub potassium: PatchNullable<f64>,
    #[serde(default)]
    pub urea: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine: PatchNullable<f64>,
    #[serde(default)]
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub haemoglobin: PatchNullable<f64>,
    #[serde(default)]
    pub ferritin: PatchNullable<f64>,
    #[serde(default)]
    pub transferrin_saturation: PatchNullable<f64>,
    #[serde(default)]
    pub hba1c: PatchNullable<f64>,
    #[serde(default)]
    pub bloods_date: PatchNullable<Date>,
    #[serde(default)]
    pub raas_inhibitor_status: PatchValue<String>,
    #[serde(default)]
    pub raas_inhibitor_agent: PatchValue<String>,
    #[serde(default)]
    pub raas_inhibitor_dose: PatchValue<String>,
    #[serde(default)]
    pub raas_inhibitor_at_target_dose: PatchValue<String>,
    #[serde(default)]
    pub raas_inhibitor_adherence: PatchValue<String>,
    #[serde(default)]
    pub beta_blocker_status: PatchValue<String>,
    #[serde(default)]
    pub beta_blocker_agent: PatchValue<String>,
    #[serde(default)]
    pub beta_blocker_dose: PatchValue<String>,
    #[serde(default)]
    pub beta_blocker_at_target_dose: PatchValue<String>,
    #[serde(default)]
    pub beta_blocker_adherence: PatchValue<String>,
    #[serde(default)]
    pub mra_status: PatchValue<String>,
    #[serde(default)]
    pub mra_agent: PatchValue<String>,
    #[serde(default)]
    pub mra_dose: PatchValue<String>,
    #[serde(default)]
    pub mra_at_target_dose: PatchValue<String>,
    #[serde(default)]
    pub mra_adherence: PatchValue<String>,
    #[serde(default)]
    pub sglt2_inhibitor_status: PatchValue<String>,
    #[serde(default)]
    pub sglt2_inhibitor_agent: PatchValue<String>,
    #[serde(default)]
    pub sglt2_inhibitor_dose: PatchValue<String>,
    #[serde(default)]
    pub sglt2_inhibitor_at_target_dose: PatchValue<String>,
    #[serde(default)]
    pub sglt2_inhibitor_adherence: PatchValue<String>,
    #[serde(default)]
    pub loop_diuretic_agent: PatchValue<String>,
    #[serde(default)]
    pub loop_diuretic_dose: PatchValue<String>,
    #[serde(default)]
    pub other_medications: PatchValue<String>,
    #[serde(default)]
    pub icd: PatchValue<String>,
    #[serde(default)]
    pub crt: PatchValue<String>,
    #[serde(default)]
    pub pacemaker: PatchValue<String>,
    #[serde(default)]
    pub device_check_status: PatchValue<String>,
    #[serde(default)]
    pub influenza_vaccination: PatchValue<String>,
    #[serde(default)]
    pub pneumococcal_vaccination: PatchValue<String>,
    #[serde(default)]
    pub covid_vaccination: PatchValue<String>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub alcohol_status: PatchValue<String>,
    #[serde(default)]
    pub daily_weights: PatchValue<String>,
    #[serde(default)]
    pub self_management_plan: PatchValue<String>,
    #[serde(default)]
    pub cardiac_rehab: PatchValue<String>,
    #[serde(default)]
    pub review_context: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            review_date: self.review_date.apply(current.review_date),
            care_setting: self.care_setting.apply(current.care_setting),
            review_type: self.review_type.apply(current.review_type),
            last_review_date: self.last_review_date.apply(current.last_review_date),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            year_of_diagnosis: self.year_of_diagnosis.apply(current.year_of_diagnosis),
            heart_failure_type: self.heart_failure_type.apply(current.heart_failure_type),
            latest_lvef: self.latest_lvef.apply(current.latest_lvef),
            last_echo_date: self.last_echo_date.apply(current.last_echo_date),
            aetiology: self.aetiology.apply(current.aetiology),
            nyha_class: self.nyha_class.apply(current.nyha_class),
            breathlessness: self.breathlessness.apply(current.breathlessness),
            orthopnoea: self.orthopnoea.apply(current.orthopnoea),
            paroxysmal_nocturnal_dyspnoea: self.paroxysmal_nocturnal_dyspnoea.apply(current.paroxysmal_nocturnal_dyspnoea),
            fatigue: self.fatigue.apply(current.fatigue),
            change_since_last_review: self.change_since_last_review.apply(current.change_since_last_review),
            decompensation: self.decompensation.apply(current.decompensation),
            weight_kg: self.weight_kg.apply(current.weight_kg),
            weight_change_kg: self.weight_change_kg.apply(current.weight_change_kg),
            peripheral_oedema: self.peripheral_oedema.apply(current.peripheral_oedema),
            raised_jvp: self.raised_jvp.apply(current.raised_jvp),
            lung_crackles: self.lung_crackles.apply(current.lung_crackles),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            diastolic_blood_pressure: self.diastolic_blood_pressure.apply(current.diastolic_blood_pressure),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            heart_rhythm: self.heart_rhythm.apply(current.heart_rhythm),
            nt_pro_bnp: self.nt_pro_bnp.apply(current.nt_pro_bnp),
            sodium: self.sodium.apply(current.sodium),
            potassium: self.potassium.apply(current.potassium),
            urea: self.urea.apply(current.urea),
            creatinine: self.creatinine.apply(current.creatinine),
            egfr: self.egfr.apply(current.egfr),
            haemoglobin: self.haemoglobin.apply(current.haemoglobin),
            ferritin: self.ferritin.apply(current.ferritin),
            transferrin_saturation: self.transferrin_saturation.apply(current.transferrin_saturation),
            hba1c: self.hba1c.apply(current.hba1c),
            bloods_date: self.bloods_date.apply(current.bloods_date),
            raas_inhibitor_status: self.raas_inhibitor_status.apply(current.raas_inhibitor_status),
            raas_inhibitor_agent: self.raas_inhibitor_agent.apply(current.raas_inhibitor_agent),
            raas_inhibitor_dose: self.raas_inhibitor_dose.apply(current.raas_inhibitor_dose),
            raas_inhibitor_at_target_dose: self.raas_inhibitor_at_target_dose.apply(current.raas_inhibitor_at_target_dose),
            raas_inhibitor_adherence: self.raas_inhibitor_adherence.apply(current.raas_inhibitor_adherence),
            beta_blocker_status: self.beta_blocker_status.apply(current.beta_blocker_status),
            beta_blocker_agent: self.beta_blocker_agent.apply(current.beta_blocker_agent),
            beta_blocker_dose: self.beta_blocker_dose.apply(current.beta_blocker_dose),
            beta_blocker_at_target_dose: self.beta_blocker_at_target_dose.apply(current.beta_blocker_at_target_dose),
            beta_blocker_adherence: self.beta_blocker_adherence.apply(current.beta_blocker_adherence),
            mra_status: self.mra_status.apply(current.mra_status),
            mra_agent: self.mra_agent.apply(current.mra_agent),
            mra_dose: self.mra_dose.apply(current.mra_dose),
            mra_at_target_dose: self.mra_at_target_dose.apply(current.mra_at_target_dose),
            mra_adherence: self.mra_adherence.apply(current.mra_adherence),
            sglt2_inhibitor_status: self.sglt2_inhibitor_status.apply(current.sglt2_inhibitor_status),
            sglt2_inhibitor_agent: self.sglt2_inhibitor_agent.apply(current.sglt2_inhibitor_agent),
            sglt2_inhibitor_dose: self.sglt2_inhibitor_dose.apply(current.sglt2_inhibitor_dose),
            sglt2_inhibitor_at_target_dose: self.sglt2_inhibitor_at_target_dose.apply(current.sglt2_inhibitor_at_target_dose),
            sglt2_inhibitor_adherence: self.sglt2_inhibitor_adherence.apply(current.sglt2_inhibitor_adherence),
            loop_diuretic_agent: self.loop_diuretic_agent.apply(current.loop_diuretic_agent),
            loop_diuretic_dose: self.loop_diuretic_dose.apply(current.loop_diuretic_dose),
            other_medications: self.other_medications.apply(current.other_medications),
            icd: self.icd.apply(current.icd),
            crt: self.crt.apply(current.crt),
            pacemaker: self.pacemaker.apply(current.pacemaker),
            device_check_status: self.device_check_status.apply(current.device_check_status),
            influenza_vaccination: self.influenza_vaccination.apply(current.influenza_vaccination),
            pneumococcal_vaccination: self.pneumococcal_vaccination.apply(current.pneumococcal_vaccination),
            covid_vaccination: self.covid_vaccination.apply(current.covid_vaccination),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            alcohol_status: self.alcohol_status.apply(current.alcohol_status),
            daily_weights: self.daily_weights.apply(current.daily_weights),
            self_management_plan: self.self_management_plan.apply(current.self_management_plan),
            cardiac_rehab: self.cardiac_rehab.apply(current.cardiac_rehab),
            review_context: self.review_context.apply(current.review_context),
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
        .prefix("api/heart-failure-review/heart_failure_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
