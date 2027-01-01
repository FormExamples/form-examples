#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hypertension_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub clinician_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub reviewed_at: Option<Date>,
    pub practice_site: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub ethnicity: String,
    #[validate(custom(function = "plausible_date"))]
    pub diagnosis_date: Option<Date>,
    pub type2_diabetes: String,
    pub chronic_kidney_disease: String,
    pub established_cvd: String,
    pub atrial_fibrillation: String,
    pub clinic_systolic: Option<i32>,
    pub clinic_diastolic: Option<i32>,
    pub home_systolic: Option<i32>,
    pub home_diastolic: Option<i32>,
    pub monitoring_method: String,
    pub postural_drop: String,
    pub antihypertensive_agents: Option<i32>,
    pub adherence: String,
    pub side_effects: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub qrisk_percent: Option<f64>,
    pub smoking_status: String,
    pub statin_therapy: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub bmi: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub lifestyle_advice: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub serum_creatinine: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub serum_potassium: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub hba1c: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub total_cholesterol: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub hdl_cholesterol: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub urine_acr: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub complications: String,
    #[validate(length(max = TEXT_MAX))]
    pub review_context: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hypertension_reviews (clinician_role, reviewed_at, practice_site, \
            patient_identifier, age_band, sex, ethnicity, diagnosis_date, type2_diabetes, \
            chronic_kidney_disease, established_cvd, atrial_fibrillation, clinic_systolic, \
            clinic_diastolic, home_systolic, home_diastolic, monitoring_method, \
            postural_drop, antihypertensive_agents, adherence, side_effects, qrisk_percent, \
            smoking_status, statin_therapy, bmi, lifestyle_advice, serum_creatinine, egfr, \
            serum_potassium, hba1c, total_cholesterol, hdl_cholesterol, urine_acr, \
            complications, review_context, patient_id, clinician_id) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, \
            $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37) \
            RETURNING *",
        )
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.practice_site)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.ethnicity)
        .bind(self.diagnosis_date)
        .bind(&self.type2_diabetes)
        .bind(&self.chronic_kidney_disease)
        .bind(&self.established_cvd)
        .bind(&self.atrial_fibrillation)
        .bind(self.clinic_systolic)
        .bind(self.clinic_diastolic)
        .bind(self.home_systolic)
        .bind(self.home_diastolic)
        .bind(&self.monitoring_method)
        .bind(&self.postural_drop)
        .bind(self.antihypertensive_agents)
        .bind(&self.adherence)
        .bind(&self.side_effects)
        .bind(self.qrisk_percent)
        .bind(&self.smoking_status)
        .bind(&self.statin_therapy)
        .bind(self.bmi)
        .bind(&self.lifestyle_advice)
        .bind(self.serum_creatinine)
        .bind(self.egfr)
        .bind(self.serum_potassium)
        .bind(self.hba1c)
        .bind(self.total_cholesterol)
        .bind(self.hdl_cholesterol)
        .bind(self.urine_acr)
        .bind(&self.complications)
        .bind(&self.review_context)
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
            "UPDATE hypertension_reviews SET clinician_role = $2, reviewed_at = $3, \
            practice_site = $4, patient_identifier = $5, age_band = $6, sex = $7, \
            ethnicity = $8, diagnosis_date = $9, type2_diabetes = $10, \
            chronic_kidney_disease = $11, established_cvd = $12, atrial_fibrillation = \
            $13, clinic_systolic = $14, clinic_diastolic = $15, home_systolic = $16, \
            home_diastolic = $17, monitoring_method = $18, postural_drop = $19, \
            antihypertensive_agents = $20, adherence = $21, side_effects = $22, \
            qrisk_percent = $23, smoking_status = $24, statin_therapy = $25, bmi = $26, \
            lifestyle_advice = $27, serum_creatinine = $28, egfr = $29, serum_potassium \
            = $30, hba1c = $31, total_cholesterol = $32, hdl_cholesterol = $33, \
            urine_acr = $34, complications = $35, review_context = $36, patient_id = \
            $37, clinician_id = $38, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($39::timestamptz IS NULL OR updated_at = $39) RETURNING *",
        )
        .bind(id)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.practice_site)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.ethnicity)
        .bind(self.diagnosis_date)
        .bind(&self.type2_diabetes)
        .bind(&self.chronic_kidney_disease)
        .bind(&self.established_cvd)
        .bind(&self.atrial_fibrillation)
        .bind(self.clinic_systolic)
        .bind(self.clinic_diastolic)
        .bind(self.home_systolic)
        .bind(self.home_diastolic)
        .bind(&self.monitoring_method)
        .bind(&self.postural_drop)
        .bind(self.antihypertensive_agents)
        .bind(&self.adherence)
        .bind(&self.side_effects)
        .bind(self.qrisk_percent)
        .bind(&self.smoking_status)
        .bind(&self.statin_therapy)
        .bind(self.bmi)
        .bind(&self.lifestyle_advice)
        .bind(self.serum_creatinine)
        .bind(self.egfr)
        .bind(self.serum_potassium)
        .bind(self.hba1c)
        .bind(self.total_cholesterol)
        .bind(self.hdl_cholesterol)
        .bind(self.urine_acr)
        .bind(&self.complications)
        .bind(&self.review_context)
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
    pub clinician_role: PatchValue<String>,
    #[serde(default)]
    pub reviewed_at: PatchNullable<Date>,
    #[serde(default)]
    pub practice_site: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub ethnicity: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_date: PatchNullable<Date>,
    #[serde(default)]
    pub type2_diabetes: PatchValue<String>,
    #[serde(default)]
    pub chronic_kidney_disease: PatchValue<String>,
    #[serde(default)]
    pub established_cvd: PatchValue<String>,
    #[serde(default)]
    pub atrial_fibrillation: PatchValue<String>,
    #[serde(default)]
    pub clinic_systolic: PatchNullable<i32>,
    #[serde(default)]
    pub clinic_diastolic: PatchNullable<i32>,
    #[serde(default)]
    pub home_systolic: PatchNullable<i32>,
    #[serde(default)]
    pub home_diastolic: PatchNullable<i32>,
    #[serde(default)]
    pub monitoring_method: PatchValue<String>,
    #[serde(default)]
    pub postural_drop: PatchValue<String>,
    #[serde(default)]
    pub antihypertensive_agents: PatchNullable<i32>,
    #[serde(default)]
    pub adherence: PatchValue<String>,
    #[serde(default)]
    pub side_effects: PatchValue<String>,
    #[serde(default)]
    pub qrisk_percent: PatchNullable<f64>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub statin_therapy: PatchValue<String>,
    #[serde(default)]
    pub bmi: PatchNullable<f64>,
    #[serde(default)]
    pub lifestyle_advice: PatchValue<String>,
    #[serde(default)]
    pub serum_creatinine: PatchNullable<f64>,
    #[serde(default)]
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub serum_potassium: PatchNullable<f64>,
    #[serde(default)]
    pub hba1c: PatchNullable<f64>,
    #[serde(default)]
    pub total_cholesterol: PatchNullable<f64>,
    #[serde(default)]
    pub hdl_cholesterol: PatchNullable<f64>,
    #[serde(default)]
    pub urine_acr: PatchNullable<f64>,
    #[serde(default)]
    pub complications: PatchValue<String>,
    #[serde(default)]
    pub review_context: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            clinician_role: self.clinician_role.apply(current.clinician_role),
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            practice_site: self.practice_site.apply(current.practice_site),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            ethnicity: self.ethnicity.apply(current.ethnicity),
            diagnosis_date: self.diagnosis_date.apply(current.diagnosis_date),
            type2_diabetes: self.type2_diabetes.apply(current.type2_diabetes),
            chronic_kidney_disease: self.chronic_kidney_disease.apply(current.chronic_kidney_disease),
            established_cvd: self.established_cvd.apply(current.established_cvd),
            atrial_fibrillation: self.atrial_fibrillation.apply(current.atrial_fibrillation),
            clinic_systolic: self.clinic_systolic.apply(current.clinic_systolic),
            clinic_diastolic: self.clinic_diastolic.apply(current.clinic_diastolic),
            home_systolic: self.home_systolic.apply(current.home_systolic),
            home_diastolic: self.home_diastolic.apply(current.home_diastolic),
            monitoring_method: self.monitoring_method.apply(current.monitoring_method),
            postural_drop: self.postural_drop.apply(current.postural_drop),
            antihypertensive_agents: self.antihypertensive_agents.apply(current.antihypertensive_agents),
            adherence: self.adherence.apply(current.adherence),
            side_effects: self.side_effects.apply(current.side_effects),
            qrisk_percent: self.qrisk_percent.apply(current.qrisk_percent),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            statin_therapy: self.statin_therapy.apply(current.statin_therapy),
            bmi: self.bmi.apply(current.bmi),
            lifestyle_advice: self.lifestyle_advice.apply(current.lifestyle_advice),
            serum_creatinine: self.serum_creatinine.apply(current.serum_creatinine),
            egfr: self.egfr.apply(current.egfr),
            serum_potassium: self.serum_potassium.apply(current.serum_potassium),
            hba1c: self.hba1c.apply(current.hba1c),
            total_cholesterol: self.total_cholesterol.apply(current.total_cholesterol),
            hdl_cholesterol: self.hdl_cholesterol.apply(current.hdl_cholesterol),
            urine_acr: self.urine_acr.apply(current.urine_acr),
            complications: self.complications.apply(current.complications),
            review_context: self.review_context.apply(current.review_context),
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
        .prefix("api/hypertension-review/hypertension_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
