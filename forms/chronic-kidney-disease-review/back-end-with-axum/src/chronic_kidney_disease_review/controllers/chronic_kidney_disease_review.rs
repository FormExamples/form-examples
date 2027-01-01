#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::chronic_kidney_disease_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub reviewed_at: Option<Date>,
    pub care_setting: String,
    pub review_type: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub diabetes_status: String,
    pub primary_cause: String,
    pub months_since_diagnosis: Option<i32>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub egfr: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub egfr_sample_date: Option<Date>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub previous_egfr: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub previous_egfr_date: Option<Date>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub acr: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub acr_sample_date: Option<Date>,
    pub acr_measured: String,
    pub systolic_blood_pressure: Option<i32>,
    pub diastolic_blood_pressure: Option<i32>,
    pub acei_or_arb_prescribed: String,
    pub sglt2i_prescribed: String,
    pub statin_prescribed: String,
    pub nephrotoxic_drug_present: String,
    pub nephrotoxic_dose_adjusted: String,
    pub medication_review_completed: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub hba1c: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub potassium: Option<f64>,
    #[validate(range(min = -99.9, max = 99.9))]
    pub bicarbonate: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub calcium: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub phosphate: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub pth: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub haemoglobin: Option<f64>,
    pub referral_decision: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO chronic_kidney_disease_reviews (patient_id, clinician_id, \
            clinician_name, clinician_role, reviewed_at, care_setting, review_type, \
            patient_identifier, age_band, sex, diabetes_status, primary_cause, \
            months_since_diagnosis, egfr, egfr_sample_date, previous_egfr, \
            previous_egfr_date, acr, acr_sample_date, acr_measured, systolic_blood_pressure, \
            diastolic_blood_pressure, acei_or_arb_prescribed, sglt2i_prescribed, \
            statin_prescribed, nephrotoxic_drug_present, nephrotoxic_dose_adjusted, \
            medication_review_completed, hba1c, potassium, bicarbonate, calcium, phosphate, \
            pth, haemoglobin, referral_decision, clinical_note) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.care_setting)
        .bind(&self.review_type)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.diabetes_status)
        .bind(&self.primary_cause)
        .bind(self.months_since_diagnosis)
        .bind(self.egfr)
        .bind(self.egfr_sample_date)
        .bind(self.previous_egfr)
        .bind(self.previous_egfr_date)
        .bind(self.acr)
        .bind(self.acr_sample_date)
        .bind(&self.acr_measured)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(&self.acei_or_arb_prescribed)
        .bind(&self.sglt2i_prescribed)
        .bind(&self.statin_prescribed)
        .bind(&self.nephrotoxic_drug_present)
        .bind(&self.nephrotoxic_dose_adjusted)
        .bind(&self.medication_review_completed)
        .bind(self.hba1c)
        .bind(self.potassium)
        .bind(self.bicarbonate)
        .bind(self.calcium)
        .bind(self.phosphate)
        .bind(self.pth)
        .bind(self.haemoglobin)
        .bind(&self.referral_decision)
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
            "UPDATE chronic_kidney_disease_reviews SET patient_id = $2, clinician_id = \
            $3, clinician_name = $4, clinician_role = $5, reviewed_at = $6, care_setting \
            = $7, review_type = $8, patient_identifier = $9, age_band = $10, sex = $11, \
            diabetes_status = $12, primary_cause = $13, months_since_diagnosis = $14, \
            egfr = $15, egfr_sample_date = $16, previous_egfr = $17, previous_egfr_date \
            = $18, acr = $19, acr_sample_date = $20, acr_measured = $21, \
            systolic_blood_pressure = $22, diastolic_blood_pressure = $23, \
            acei_or_arb_prescribed = $24, sglt2i_prescribed = $25, statin_prescribed = \
            $26, nephrotoxic_drug_present = $27, nephrotoxic_dose_adjusted = $28, \
            medication_review_completed = $29, hba1c = $30, potassium = $31, bicarbonate \
            = $32, calcium = $33, phosphate = $34, pth = $35, haemoglobin = $36, \
            referral_decision = $37, clinical_note = $38, updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($39::timestamptz IS NULL OR updated_at = $39) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.care_setting)
        .bind(&self.review_type)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.diabetes_status)
        .bind(&self.primary_cause)
        .bind(self.months_since_diagnosis)
        .bind(self.egfr)
        .bind(self.egfr_sample_date)
        .bind(self.previous_egfr)
        .bind(self.previous_egfr_date)
        .bind(self.acr)
        .bind(self.acr_sample_date)
        .bind(&self.acr_measured)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(&self.acei_or_arb_prescribed)
        .bind(&self.sglt2i_prescribed)
        .bind(&self.statin_prescribed)
        .bind(&self.nephrotoxic_drug_present)
        .bind(&self.nephrotoxic_dose_adjusted)
        .bind(&self.medication_review_completed)
        .bind(self.hba1c)
        .bind(self.potassium)
        .bind(self.bicarbonate)
        .bind(self.calcium)
        .bind(self.phosphate)
        .bind(self.pth)
        .bind(self.haemoglobin)
        .bind(&self.referral_decision)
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
    pub reviewed_at: PatchNullable<Date>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub review_type: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub diabetes_status: PatchValue<String>,
    #[serde(default)]
    pub primary_cause: PatchValue<String>,
    #[serde(default)]
    pub months_since_diagnosis: PatchNullable<i32>,
    #[serde(default)]
    pub egfr: PatchNullable<f64>,
    #[serde(default)]
    pub egfr_sample_date: PatchNullable<Date>,
    #[serde(default)]
    pub previous_egfr: PatchNullable<f64>,
    #[serde(default)]
    pub previous_egfr_date: PatchNullable<Date>,
    #[serde(default)]
    pub acr: PatchNullable<f64>,
    #[serde(default)]
    pub acr_sample_date: PatchNullable<Date>,
    #[serde(default)]
    pub acr_measured: PatchValue<String>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub acei_or_arb_prescribed: PatchValue<String>,
    #[serde(default)]
    pub sglt2i_prescribed: PatchValue<String>,
    #[serde(default)]
    pub statin_prescribed: PatchValue<String>,
    #[serde(default)]
    pub nephrotoxic_drug_present: PatchValue<String>,
    #[serde(default)]
    pub nephrotoxic_dose_adjusted: PatchValue<String>,
    #[serde(default)]
    pub medication_review_completed: PatchValue<String>,
    #[serde(default)]
    pub hba1c: PatchNullable<f64>,
    #[serde(default)]
    pub potassium: PatchNullable<f64>,
    #[serde(default)]
    pub bicarbonate: PatchNullable<f64>,
    #[serde(default)]
    pub calcium: PatchNullable<f64>,
    #[serde(default)]
    pub phosphate: PatchNullable<f64>,
    #[serde(default)]
    pub pth: PatchNullable<f64>,
    #[serde(default)]
    pub haemoglobin: PatchNullable<f64>,
    #[serde(default)]
    pub referral_decision: PatchValue<String>,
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
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            review_type: self.review_type.apply(current.review_type),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            diabetes_status: self.diabetes_status.apply(current.diabetes_status),
            primary_cause: self.primary_cause.apply(current.primary_cause),
            months_since_diagnosis: self.months_since_diagnosis.apply(current.months_since_diagnosis),
            egfr: self.egfr.apply(current.egfr),
            egfr_sample_date: self.egfr_sample_date.apply(current.egfr_sample_date),
            previous_egfr: self.previous_egfr.apply(current.previous_egfr),
            previous_egfr_date: self.previous_egfr_date.apply(current.previous_egfr_date),
            acr: self.acr.apply(current.acr),
            acr_sample_date: self.acr_sample_date.apply(current.acr_sample_date),
            acr_measured: self.acr_measured.apply(current.acr_measured),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            diastolic_blood_pressure: self.diastolic_blood_pressure.apply(current.diastolic_blood_pressure),
            acei_or_arb_prescribed: self.acei_or_arb_prescribed.apply(current.acei_or_arb_prescribed),
            sglt2i_prescribed: self.sglt2i_prescribed.apply(current.sglt2i_prescribed),
            statin_prescribed: self.statin_prescribed.apply(current.statin_prescribed),
            nephrotoxic_drug_present: self.nephrotoxic_drug_present.apply(current.nephrotoxic_drug_present),
            nephrotoxic_dose_adjusted: self.nephrotoxic_dose_adjusted.apply(current.nephrotoxic_dose_adjusted),
            medication_review_completed: self.medication_review_completed.apply(current.medication_review_completed),
            hba1c: self.hba1c.apply(current.hba1c),
            potassium: self.potassium.apply(current.potassium),
            bicarbonate: self.bicarbonate.apply(current.bicarbonate),
            calcium: self.calcium.apply(current.calcium),
            phosphate: self.phosphate.apply(current.phosphate),
            pth: self.pth.apply(current.pth),
            haemoglobin: self.haemoglobin.apply(current.haemoglobin),
            referral_decision: self.referral_decision.apply(current.referral_decision),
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
        .prefix("api/chronic-kidney-disease-review/chronic_kidney_disease_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
