#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::endoscopy_test_requests::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Uuid,
    pub status: String,
    pub site_name: String,
    pub setting: String,
    #[validate(custom(function = "plausible_date"))]
    pub referral_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub requested_by_date: Option<Date>,
    pub requested_procedure: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub red_flag_dysphagia: bool,
    pub red_flag_weight_loss: bool,
    pub red_flag_anaemia: bool,
    pub red_flag_gi_bleeding: bool,
    pub red_flag_abdominal_mass: bool,
    pub red_flag_age_over_55: bool,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub fit_result_ug_g: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub haemoglobin_g_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub ferritin_ug_l: Option<f64>,
    pub taking_anticoagulant: bool,
    pub anticoagulant_agent: String,
    pub taking_antiplatelet: bool,
    pub antiplatelet_agent: String,
    pub diabetes_medication: String,
    pub allergies: String,
    pub latex_allergy: bool,
    pub cardiac_nyha_class: String,
    pub pacemaker_icd: bool,
    pub chronic_kidney_disease: bool,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr_ml_min: Option<f64>,
    pub sleep_apnoea: bool,
    pub neutropenia: bool,
    pub asa_grade: String,
    pub vcjd_risk: bool,
    pub cpe_carriage: bool,
    pub mrsa: bool,
    pub blood_borne_virus: bool,
    pub fit_for_bowel_prep: bool,
    pub bowel_prep_agent: String,
    pub sedation: String,
    pub escort_available: bool,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub interpreter_required: bool,
    pub notes: String,
    #[serde(default)]
    pub screen_complete: Option<bool>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO endoscopy_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, requested_procedure, \
            primary_indication, clinical_question, relevant_history, red_flag_dysphagia, \
            red_flag_weight_loss, red_flag_anaemia, red_flag_gi_bleeding, \
            red_flag_abdominal_mass, red_flag_age_over_55, fit_result_ug_g, \
            haemoglobin_g_l, ferritin_ug_l, taking_anticoagulant, anticoagulant_agent, \
            taking_antiplatelet, antiplatelet_agent, diabetes_medication, allergies, \
            latex_allergy, cardiac_nyha_class, pacemaker_icd, chronic_kidney_disease, \
            egfr_ml_min, sleep_apnoea, neutropenia, asa_grade, vcjd_risk, cpe_carriage, \
            mrsa, blood_borne_virus, fit_for_bowel_prep, bowel_prep_agent, sedation, \
            escort_available, urgency, supervising_consultant, requester_contact, \
            interpreter_required, notes, screen_complete) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, \
            $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, \
            $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, COALESCE($48, FALSE)) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.requested_procedure)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.red_flag_dysphagia)
        .bind(self.red_flag_weight_loss)
        .bind(self.red_flag_anaemia)
        .bind(self.red_flag_gi_bleeding)
        .bind(self.red_flag_abdominal_mass)
        .bind(self.red_flag_age_over_55)
        .bind(self.fit_result_ug_g)
        .bind(self.haemoglobin_g_l)
        .bind(self.ferritin_ug_l)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(&self.antiplatelet_agent)
        .bind(&self.diabetes_medication)
        .bind(&self.allergies)
        .bind(self.latex_allergy)
        .bind(&self.cardiac_nyha_class)
        .bind(self.pacemaker_icd)
        .bind(self.chronic_kidney_disease)
        .bind(self.egfr_ml_min)
        .bind(self.sleep_apnoea)
        .bind(self.neutropenia)
        .bind(&self.asa_grade)
        .bind(self.vcjd_risk)
        .bind(self.cpe_carriage)
        .bind(self.mrsa)
        .bind(self.blood_borne_virus)
        .bind(self.fit_for_bowel_prep)
        .bind(&self.bowel_prep_agent)
        .bind(&self.sedation)
        .bind(self.escort_available)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(self.interpreter_required)
        .bind(&self.notes)
        .bind(self.screen_complete)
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
            "UPDATE endoscopy_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, requested_procedure = $9, primary_indication = $10, \
            clinical_question = $11, relevant_history = $12, red_flag_dysphagia = $13, \
            red_flag_weight_loss = $14, red_flag_anaemia = $15, red_flag_gi_bleeding = \
            $16, red_flag_abdominal_mass = $17, red_flag_age_over_55 = $18, \
            fit_result_ug_g = $19, haemoglobin_g_l = $20, ferritin_ug_l = $21, \
            taking_anticoagulant = $22, anticoagulant_agent = $23, taking_antiplatelet = \
            $24, antiplatelet_agent = $25, diabetes_medication = $26, allergies = $27, \
            latex_allergy = $28, cardiac_nyha_class = $29, pacemaker_icd = $30, \
            chronic_kidney_disease = $31, egfr_ml_min = $32, sleep_apnoea = $33, \
            neutropenia = $34, asa_grade = $35, vcjd_risk = $36, cpe_carriage = $37, \
            mrsa = $38, blood_borne_virus = $39, fit_for_bowel_prep = $40, \
            bowel_prep_agent = $41, sedation = $42, escort_available = $43, urgency = \
            $44, supervising_consultant = $45, requester_contact = $46, \
            interpreter_required = $47, notes = $48, screen_complete = COALESCE($49, \
            screen_complete), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($50::timestamptz IS NULL OR updated_at = $50) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.requested_procedure)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.red_flag_dysphagia)
        .bind(self.red_flag_weight_loss)
        .bind(self.red_flag_anaemia)
        .bind(self.red_flag_gi_bleeding)
        .bind(self.red_flag_abdominal_mass)
        .bind(self.red_flag_age_over_55)
        .bind(self.fit_result_ug_g)
        .bind(self.haemoglobin_g_l)
        .bind(self.ferritin_ug_l)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(&self.antiplatelet_agent)
        .bind(&self.diabetes_medication)
        .bind(&self.allergies)
        .bind(self.latex_allergy)
        .bind(&self.cardiac_nyha_class)
        .bind(self.pacemaker_icd)
        .bind(self.chronic_kidney_disease)
        .bind(self.egfr_ml_min)
        .bind(self.sleep_apnoea)
        .bind(self.neutropenia)
        .bind(&self.asa_grade)
        .bind(self.vcjd_risk)
        .bind(self.cpe_carriage)
        .bind(self.mrsa)
        .bind(self.blood_borne_virus)
        .bind(self.fit_for_bowel_prep)
        .bind(&self.bowel_prep_agent)
        .bind(&self.sedation)
        .bind(self.escort_available)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(self.interpreter_required)
        .bind(&self.notes)
        .bind(self.screen_complete)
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
    pub clinician_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub site_name: PatchValue<String>,
    #[serde(default)]
    pub setting: PatchValue<String>,
    #[serde(default)]
    pub referral_date: PatchNullable<Date>,
    #[serde(default)]
    pub requested_by_date: PatchNullable<Date>,
    #[serde(default)]
    pub requested_procedure: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub red_flag_dysphagia: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_weight_loss: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_anaemia: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_gi_bleeding: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_abdominal_mass: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_age_over_55: PatchValue<bool>,
    #[serde(default)]
    pub fit_result_ug_g: PatchNullable<f64>,
    #[serde(default)]
    pub haemoglobin_g_l: PatchNullable<f64>,
    #[serde(default)]
    pub ferritin_ug_l: PatchNullable<f64>,
    #[serde(default)]
    pub taking_anticoagulant: PatchValue<bool>,
    #[serde(default)]
    pub anticoagulant_agent: PatchValue<String>,
    #[serde(default)]
    pub taking_antiplatelet: PatchValue<bool>,
    #[serde(default)]
    pub antiplatelet_agent: PatchValue<String>,
    #[serde(default)]
    pub diabetes_medication: PatchValue<String>,
    #[serde(default)]
    pub allergies: PatchValue<String>,
    #[serde(default)]
    pub latex_allergy: PatchValue<bool>,
    #[serde(default)]
    pub cardiac_nyha_class: PatchValue<String>,
    #[serde(default)]
    pub pacemaker_icd: PatchValue<bool>,
    #[serde(default)]
    pub chronic_kidney_disease: PatchValue<bool>,
    #[serde(default)]
    pub egfr_ml_min: PatchNullable<f64>,
    #[serde(default)]
    pub sleep_apnoea: PatchValue<bool>,
    #[serde(default)]
    pub neutropenia: PatchValue<bool>,
    #[serde(default)]
    pub asa_grade: PatchValue<String>,
    #[serde(default)]
    pub vcjd_risk: PatchValue<bool>,
    #[serde(default)]
    pub cpe_carriage: PatchValue<bool>,
    #[serde(default)]
    pub mrsa: PatchValue<bool>,
    #[serde(default)]
    pub blood_borne_virus: PatchValue<bool>,
    #[serde(default)]
    pub fit_for_bowel_prep: PatchValue<bool>,
    #[serde(default)]
    pub bowel_prep_agent: PatchValue<String>,
    #[serde(default)]
    pub sedation: PatchValue<String>,
    #[serde(default)]
    pub escort_available: PatchValue<bool>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
    #[serde(default)]
    pub interpreter_required: PatchValue<bool>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub screen_complete: PatchValue<bool>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            site_name: self.site_name.apply(current.site_name),
            setting: self.setting.apply(current.setting),
            referral_date: self.referral_date.apply(current.referral_date),
            requested_by_date: self.requested_by_date.apply(current.requested_by_date),
            requested_procedure: self.requested_procedure.apply(current.requested_procedure),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            red_flag_dysphagia: self.red_flag_dysphagia.apply(current.red_flag_dysphagia),
            red_flag_weight_loss: self.red_flag_weight_loss.apply(current.red_flag_weight_loss),
            red_flag_anaemia: self.red_flag_anaemia.apply(current.red_flag_anaemia),
            red_flag_gi_bleeding: self.red_flag_gi_bleeding.apply(current.red_flag_gi_bleeding),
            red_flag_abdominal_mass: self.red_flag_abdominal_mass.apply(current.red_flag_abdominal_mass),
            red_flag_age_over_55: self.red_flag_age_over_55.apply(current.red_flag_age_over_55),
            fit_result_ug_g: self.fit_result_ug_g.apply(current.fit_result_ug_g),
            haemoglobin_g_l: self.haemoglobin_g_l.apply(current.haemoglobin_g_l),
            ferritin_ug_l: self.ferritin_ug_l.apply(current.ferritin_ug_l),
            taking_anticoagulant: self.taking_anticoagulant.apply(current.taking_anticoagulant),
            anticoagulant_agent: self.anticoagulant_agent.apply(current.anticoagulant_agent),
            taking_antiplatelet: self.taking_antiplatelet.apply(current.taking_antiplatelet),
            antiplatelet_agent: self.antiplatelet_agent.apply(current.antiplatelet_agent),
            diabetes_medication: self.diabetes_medication.apply(current.diabetes_medication),
            allergies: self.allergies.apply(current.allergies),
            latex_allergy: self.latex_allergy.apply(current.latex_allergy),
            cardiac_nyha_class: self.cardiac_nyha_class.apply(current.cardiac_nyha_class),
            pacemaker_icd: self.pacemaker_icd.apply(current.pacemaker_icd),
            chronic_kidney_disease: self.chronic_kidney_disease.apply(current.chronic_kidney_disease),
            egfr_ml_min: self.egfr_ml_min.apply(current.egfr_ml_min),
            sleep_apnoea: self.sleep_apnoea.apply(current.sleep_apnoea),
            neutropenia: self.neutropenia.apply(current.neutropenia),
            asa_grade: self.asa_grade.apply(current.asa_grade),
            vcjd_risk: self.vcjd_risk.apply(current.vcjd_risk),
            cpe_carriage: self.cpe_carriage.apply(current.cpe_carriage),
            mrsa: self.mrsa.apply(current.mrsa),
            blood_borne_virus: self.blood_borne_virus.apply(current.blood_borne_virus),
            fit_for_bowel_prep: self.fit_for_bowel_prep.apply(current.fit_for_bowel_prep),
            bowel_prep_agent: self.bowel_prep_agent.apply(current.bowel_prep_agent),
            sedation: self.sedation.apply(current.sedation),
            escort_available: self.escort_available.apply(current.escort_available),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
            interpreter_required: self.interpreter_required.apply(current.interpreter_required),
            notes: self.notes.apply(current.notes),
            screen_complete: Some(self.screen_complete.apply(current.screen_complete)),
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
        .prefix("api/endoscopy-test-request/endoscopy_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
