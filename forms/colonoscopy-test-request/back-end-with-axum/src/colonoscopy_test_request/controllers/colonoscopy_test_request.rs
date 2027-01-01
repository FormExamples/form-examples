#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::colonoscopy_test_requests::Model;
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
    pub procedure: String,
    pub primary_indication: String,
    pub clinical_question: String,
    pub relevant_history: String,
    pub red_flag_weight_loss: bool,
    pub red_flag_anaemia: bool,
    pub red_flag_abdominal_mass: bool,
    pub red_flag_rectal_bleeding: bool,
    #[validate(range(min = -9999999.9, max = 9999999.9))]
    pub fit_result_ug_g: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub haemoglobin_g_l: Option<f64>,
    pub taking_anticoagulant: bool,
    pub anticoagulant_agent: String,
    pub taking_antiplatelet: bool,
    pub antiplatelet_agent: String,
    pub diabetes_medication: String,
    pub fit_for_bowel_prep: bool,
    pub bowel_prep_agent: String,
    pub chronic_kidney_disease: bool,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr_ml_min: Option<f64>,
    pub asa_grade: String,
    pub urgency: String,
    pub supervising_consultant: String,
    pub requester_contact: String,
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO colonoscopy_test_requests (patient_id, clinician_id, status, \
            site_name, setting, referral_date, requested_by_date, procedure, \
            primary_indication, clinical_question, relevant_history, \
            red_flag_weight_loss, red_flag_anaemia, red_flag_abdominal_mass, \
            red_flag_rectal_bleeding, fit_result_ug_g, haemoglobin_g_l, \
            taking_anticoagulant, anticoagulant_agent, taking_antiplatelet, \
            antiplatelet_agent, diabetes_medication, fit_for_bowel_prep, \
            bowel_prep_agent, chronic_kidney_disease, egfr_ml_min, asa_grade, urgency, \
            supervising_consultant, requester_contact, notes) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.procedure)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.red_flag_weight_loss)
        .bind(self.red_flag_anaemia)
        .bind(self.red_flag_abdominal_mass)
        .bind(self.red_flag_rectal_bleeding)
        .bind(self.fit_result_ug_g)
        .bind(self.haemoglobin_g_l)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(&self.antiplatelet_agent)
        .bind(&self.diabetes_medication)
        .bind(self.fit_for_bowel_prep)
        .bind(&self.bowel_prep_agent)
        .bind(self.chronic_kidney_disease)
        .bind(self.egfr_ml_min)
        .bind(&self.asa_grade)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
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
            "UPDATE colonoscopy_test_requests SET patient_id = $2, clinician_id = $3, \
            status = $4, site_name = $5, setting = $6, referral_date = $7, \
            requested_by_date = $8, procedure = $9, primary_indication = $10, \
            clinical_question = $11, relevant_history = $12, red_flag_weight_loss = $13, \
            red_flag_anaemia = $14, red_flag_abdominal_mass = $15, \
            red_flag_rectal_bleeding = $16, fit_result_ug_g = $17, haemoglobin_g_l = \
            $18, taking_anticoagulant = $19, anticoagulant_agent = $20, \
            taking_antiplatelet = $21, antiplatelet_agent = $22, diabetes_medication = \
            $23, fit_for_bowel_prep = $24, bowel_prep_agent = $25, \
            chronic_kidney_disease = $26, egfr_ml_min = $27, asa_grade = $28, urgency = \
            $29, supervising_consultant = $30, requester_contact = $31, notes = $32, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.site_name)
        .bind(&self.setting)
        .bind(self.referral_date)
        .bind(self.requested_by_date)
        .bind(&self.procedure)
        .bind(&self.primary_indication)
        .bind(&self.clinical_question)
        .bind(&self.relevant_history)
        .bind(self.red_flag_weight_loss)
        .bind(self.red_flag_anaemia)
        .bind(self.red_flag_abdominal_mass)
        .bind(self.red_flag_rectal_bleeding)
        .bind(self.fit_result_ug_g)
        .bind(self.haemoglobin_g_l)
        .bind(self.taking_anticoagulant)
        .bind(&self.anticoagulant_agent)
        .bind(self.taking_antiplatelet)
        .bind(&self.antiplatelet_agent)
        .bind(&self.diabetes_medication)
        .bind(self.fit_for_bowel_prep)
        .bind(&self.bowel_prep_agent)
        .bind(self.chronic_kidney_disease)
        .bind(self.egfr_ml_min)
        .bind(&self.asa_grade)
        .bind(&self.urgency)
        .bind(&self.supervising_consultant)
        .bind(&self.requester_contact)
        .bind(&self.notes)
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
    pub procedure: PatchValue<String>,
    #[serde(default)]
    pub primary_indication: PatchValue<String>,
    #[serde(default)]
    pub clinical_question: PatchValue<String>,
    #[serde(default)]
    pub relevant_history: PatchValue<String>,
    #[serde(default)]
    pub red_flag_weight_loss: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_anaemia: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_abdominal_mass: PatchValue<bool>,
    #[serde(default)]
    pub red_flag_rectal_bleeding: PatchValue<bool>,
    #[serde(default)]
    pub fit_result_ug_g: PatchNullable<f64>,
    #[serde(default)]
    pub haemoglobin_g_l: PatchNullable<f64>,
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
    pub fit_for_bowel_prep: PatchValue<bool>,
    #[serde(default)]
    pub bowel_prep_agent: PatchValue<String>,
    #[serde(default)]
    pub chronic_kidney_disease: PatchValue<bool>,
    #[serde(default)]
    pub egfr_ml_min: PatchNullable<f64>,
    #[serde(default)]
    pub asa_grade: PatchValue<String>,
    #[serde(default)]
    pub urgency: PatchValue<String>,
    #[serde(default)]
    pub supervising_consultant: PatchValue<String>,
    #[serde(default)]
    pub requester_contact: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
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
            procedure: self.procedure.apply(current.procedure),
            primary_indication: self.primary_indication.apply(current.primary_indication),
            clinical_question: self.clinical_question.apply(current.clinical_question),
            relevant_history: self.relevant_history.apply(current.relevant_history),
            red_flag_weight_loss: self.red_flag_weight_loss.apply(current.red_flag_weight_loss),
            red_flag_anaemia: self.red_flag_anaemia.apply(current.red_flag_anaemia),
            red_flag_abdominal_mass: self.red_flag_abdominal_mass.apply(current.red_flag_abdominal_mass),
            red_flag_rectal_bleeding: self.red_flag_rectal_bleeding.apply(current.red_flag_rectal_bleeding),
            fit_result_ug_g: self.fit_result_ug_g.apply(current.fit_result_ug_g),
            haemoglobin_g_l: self.haemoglobin_g_l.apply(current.haemoglobin_g_l),
            taking_anticoagulant: self.taking_anticoagulant.apply(current.taking_anticoagulant),
            anticoagulant_agent: self.anticoagulant_agent.apply(current.anticoagulant_agent),
            taking_antiplatelet: self.taking_antiplatelet.apply(current.taking_antiplatelet),
            antiplatelet_agent: self.antiplatelet_agent.apply(current.antiplatelet_agent),
            diabetes_medication: self.diabetes_medication.apply(current.diabetes_medication),
            fit_for_bowel_prep: self.fit_for_bowel_prep.apply(current.fit_for_bowel_prep),
            bowel_prep_agent: self.bowel_prep_agent.apply(current.bowel_prep_agent),
            chronic_kidney_disease: self.chronic_kidney_disease.apply(current.chronic_kidney_disease),
            egfr_ml_min: self.egfr_ml_min.apply(current.egfr_ml_min),
            asa_grade: self.asa_grade.apply(current.asa_grade),
            urgency: self.urgency.apply(current.urgency),
            supervising_consultant: self.supervising_consultant.apply(current.supervising_consultant),
            requester_contact: self.requester_contact.apply(current.requester_contact),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/colonoscopy-test-request/colonoscopy_test_requests/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
