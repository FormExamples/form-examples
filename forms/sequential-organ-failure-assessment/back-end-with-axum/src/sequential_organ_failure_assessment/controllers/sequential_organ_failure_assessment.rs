#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::sequential_organ_failure_assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub assessor_name: String,
    pub assessor_role: String,
    pub assessor_registration_number: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_location: String,
    pub hours_since_admission: Option<i32>,
    pub patient_identifier: String,
    pub age_years: Option<i32>,
    pub sex: String,
    #[validate(length(max = TEXT_MAX))]
    pub admission_diagnosis: String,
    pub suspected_infection: String,
    pub baseline_sofa_total: Option<i32>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub pao2: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub fio2: Option<f64>,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub pao2_fio2_ratio: Option<f64>,
    pub respiratory_support: String,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub platelets: Option<f64>,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub bilirubin: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub map: Option<f64>,
    pub vasopressor: String,
    #[validate(range(min = -999.999, max = 999.999))]
    pub vasopressor_dose: Option<f64>,
    pub glasgow_coma_scale: Option<i32>,
    pub sedated: bool,
    #[validate(range(min = -999999.9, max = 999999.9))]
    pub creatinine: Option<f64>,
    pub urine_output: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO sequential_organ_failure_assessments (patient_id, clinician_id, \
            assessor_name, assessor_role, assessor_registration_number, assessed_at, \
            care_location, hours_since_admission, patient_identifier, age_years, sex, \
            admission_diagnosis, suspected_infection, baseline_sofa_total, pao2, fio2, \
            pao2_fio2_ratio, respiratory_support, platelets, bilirubin, map, vasopressor, \
            vasopressor_dose, glasgow_coma_scale, sedated, creatinine, urine_output, \
            clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28) \
            RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(&self.assessor_registration_number)
        .bind(self.assessed_at)
        .bind(&self.care_location)
        .bind(self.hours_since_admission)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(&self.admission_diagnosis)
        .bind(&self.suspected_infection)
        .bind(self.baseline_sofa_total)
        .bind(self.pao2)
        .bind(self.fio2)
        .bind(self.pao2_fio2_ratio)
        .bind(&self.respiratory_support)
        .bind(self.platelets)
        .bind(self.bilirubin)
        .bind(self.map)
        .bind(&self.vasopressor)
        .bind(self.vasopressor_dose)
        .bind(self.glasgow_coma_scale)
        .bind(self.sedated)
        .bind(self.creatinine)
        .bind(self.urine_output)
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
            "UPDATE sequential_organ_failure_assessments SET patient_id = $2, \
            clinician_id = $3, assessor_name = $4, assessor_role = $5, \
            assessor_registration_number = $6, assessed_at = $7, care_location = $8, \
            hours_since_admission = $9, patient_identifier = $10, age_years = $11, sex = \
            $12, admission_diagnosis = $13, suspected_infection = $14, \
            baseline_sofa_total = $15, pao2 = $16, fio2 = $17, pao2_fio2_ratio = $18, \
            respiratory_support = $19, platelets = $20, bilirubin = $21, map = $22, \
            vasopressor = $23, vasopressor_dose = $24, glasgow_coma_scale = $25, sedated \
            = $26, creatinine = $27, urine_output = $28, clinical_note = $29, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($30::timestamptz IS NULL OR updated_at = $30) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.assessor_name)
        .bind(&self.assessor_role)
        .bind(&self.assessor_registration_number)
        .bind(self.assessed_at)
        .bind(&self.care_location)
        .bind(self.hours_since_admission)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(&self.admission_diagnosis)
        .bind(&self.suspected_infection)
        .bind(self.baseline_sofa_total)
        .bind(self.pao2)
        .bind(self.fio2)
        .bind(self.pao2_fio2_ratio)
        .bind(&self.respiratory_support)
        .bind(self.platelets)
        .bind(self.bilirubin)
        .bind(self.map)
        .bind(&self.vasopressor)
        .bind(self.vasopressor_dose)
        .bind(self.glasgow_coma_scale)
        .bind(self.sedated)
        .bind(self.creatinine)
        .bind(self.urine_output)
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
    pub assessor_registration_number: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_location: PatchValue<String>,
    #[serde(default)]
    pub hours_since_admission: PatchNullable<i32>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_years: PatchNullable<i32>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub admission_diagnosis: PatchValue<String>,
    #[serde(default)]
    pub suspected_infection: PatchValue<String>,
    #[serde(default)]
    pub baseline_sofa_total: PatchNullable<i32>,
    #[serde(default)]
    pub pao2: PatchNullable<f64>,
    #[serde(default)]
    pub fio2: PatchNullable<f64>,
    #[serde(default)]
    pub pao2_fio2_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub respiratory_support: PatchValue<String>,
    #[serde(default)]
    pub platelets: PatchNullable<f64>,
    #[serde(default)]
    pub bilirubin: PatchNullable<f64>,
    #[serde(default)]
    pub map: PatchNullable<f64>,
    #[serde(default)]
    pub vasopressor: PatchValue<String>,
    #[serde(default)]
    pub vasopressor_dose: PatchNullable<f64>,
    #[serde(default)]
    pub glasgow_coma_scale: PatchNullable<i32>,
    #[serde(default)]
    pub sedated: PatchValue<bool>,
    #[serde(default)]
    pub creatinine: PatchNullable<f64>,
    #[serde(default)]
    pub urine_output: PatchNullable<i32>,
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
            assessor_registration_number: self.assessor_registration_number.apply(current.assessor_registration_number),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_location: self.care_location.apply(current.care_location),
            hours_since_admission: self.hours_since_admission.apply(current.hours_since_admission),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_years: self.age_years.apply(current.age_years),
            sex: self.sex.apply(current.sex),
            admission_diagnosis: self.admission_diagnosis.apply(current.admission_diagnosis),
            suspected_infection: self.suspected_infection.apply(current.suspected_infection),
            baseline_sofa_total: self.baseline_sofa_total.apply(current.baseline_sofa_total),
            pao2: self.pao2.apply(current.pao2),
            fio2: self.fio2.apply(current.fio2),
            pao2_fio2_ratio: self.pao2_fio2_ratio.apply(current.pao2_fio2_ratio),
            respiratory_support: self.respiratory_support.apply(current.respiratory_support),
            platelets: self.platelets.apply(current.platelets),
            bilirubin: self.bilirubin.apply(current.bilirubin),
            map: self.map.apply(current.map),
            vasopressor: self.vasopressor.apply(current.vasopressor),
            vasopressor_dose: self.vasopressor_dose.apply(current.vasopressor_dose),
            glasgow_coma_scale: self.glasgow_coma_scale.apply(current.glasgow_coma_scale),
            sedated: self.sedated.apply(current.sedated),
            creatinine: self.creatinine.apply(current.creatinine),
            urine_output: self.urine_output.apply(current.urine_output),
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
        .prefix("api/sequential-organ-failure-assessment/sequential_organ_failure_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
