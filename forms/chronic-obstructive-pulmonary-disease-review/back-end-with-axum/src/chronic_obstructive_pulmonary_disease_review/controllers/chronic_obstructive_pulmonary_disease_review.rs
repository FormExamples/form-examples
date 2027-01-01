#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::chronic_obstructive_pulmonary_disease_reviews::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_name: String,
    pub clinician_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub reviewed_at: Option<Date>,
    pub review_type: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub diagnosis_year: Option<i32>,
    pub spirometry_confirmed: String,
    #[validate(length(max = TEXT_MAX))]
    pub exposure_notes: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub fev1_litres: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub fev1_percent_predicted: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub fvc_litres: Option<f64>,
    #[validate(range(min = -9.999, max = 9.999))]
    pub fev1_fvc_ratio: Option<f64>,
    #[validate(custom(function = "plausible_date"))]
    pub spirometry_date: Option<Date>,
    pub mrc_grade: Option<i32>,
    pub mmrc_grade: Option<i32>,
    pub cat_score: Option<i32>,
    pub exacerbations_last_12m: Option<i32>,
    pub hospitalisations_last_12m: Option<i32>,
    #[validate(custom(function = "plausible_date"))]
    pub last_exacerbation_date: Option<Date>,
    pub rescue_pack_courses: Option<i32>,
    pub smoking_status: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub pack_years: Option<f64>,
    pub cessation_support_offered: String,
    #[validate(length(max = TEXT_MAX))]
    pub inhaled_therapy: String,
    #[validate(length(max = TEXT_MAX))]
    pub device_type: String,
    pub inhaler_technique_checked: String,
    pub inhaler_technique_adequate: String,
    pub adherence: String,
    pub influenza_vaccine: String,
    pub pneumococcal_vaccine: String,
    pub covid_vaccine: String,
    pub pulmonary_rehab_status: String,
    pub oxygen_use: String,
    pub resting_spo2: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub comorbidities: String,
    pub self_management_plan: String,
    pub rescue_pack_supplied: String,
    #[validate(length(max = TEXT_MAX))]
    pub next_review_interval: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO chronic_obstructive_pulmonary_disease_reviews (patient_id, \
            clinician_id, clinician_name, clinician_role, reviewed_at, review_type, \
            patient_identifier, age_band, sex, diagnosis_year, spirometry_confirmed, \
            exposure_notes, fev1_litres, fev1_percent_predicted, fvc_litres, fev1_fvc_ratio, \
            spirometry_date, mrc_grade, mmrc_grade, cat_score, exacerbations_last_12m, \
            hospitalisations_last_12m, last_exacerbation_date, rescue_pack_courses, \
            smoking_status, pack_years, cessation_support_offered, inhaled_therapy, \
            device_type, inhaler_technique_checked, inhaler_technique_adequate, adherence, \
            influenza_vaccine, pneumococcal_vaccine, covid_vaccine, pulmonary_rehab_status, \
            oxygen_use, resting_spo2, comorbidities, self_management_plan, \
            rescue_pack_supplied, next_review_interval, clinician_note) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, \
            $37, $38, $39, $40, $41, $42, $43) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.review_type)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.diagnosis_year)
        .bind(&self.spirometry_confirmed)
        .bind(&self.exposure_notes)
        .bind(self.fev1_litres)
        .bind(self.fev1_percent_predicted)
        .bind(self.fvc_litres)
        .bind(self.fev1_fvc_ratio)
        .bind(self.spirometry_date)
        .bind(self.mrc_grade)
        .bind(self.mmrc_grade)
        .bind(self.cat_score)
        .bind(self.exacerbations_last_12m)
        .bind(self.hospitalisations_last_12m)
        .bind(self.last_exacerbation_date)
        .bind(self.rescue_pack_courses)
        .bind(&self.smoking_status)
        .bind(self.pack_years)
        .bind(&self.cessation_support_offered)
        .bind(&self.inhaled_therapy)
        .bind(&self.device_type)
        .bind(&self.inhaler_technique_checked)
        .bind(&self.inhaler_technique_adequate)
        .bind(&self.adherence)
        .bind(&self.influenza_vaccine)
        .bind(&self.pneumococcal_vaccine)
        .bind(&self.covid_vaccine)
        .bind(&self.pulmonary_rehab_status)
        .bind(&self.oxygen_use)
        .bind(self.resting_spo2)
        .bind(&self.comorbidities)
        .bind(&self.self_management_plan)
        .bind(&self.rescue_pack_supplied)
        .bind(&self.next_review_interval)
        .bind(&self.clinician_note)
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
            "UPDATE chronic_obstructive_pulmonary_disease_reviews SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, reviewed_at = \
            $6, review_type = $7, patient_identifier = $8, age_band = $9, sex = $10, \
            diagnosis_year = $11, spirometry_confirmed = $12, exposure_notes = $13, \
            fev1_litres = $14, fev1_percent_predicted = $15, fvc_litres = $16, \
            fev1_fvc_ratio = $17, spirometry_date = $18, mrc_grade = $19, mmrc_grade = \
            $20, cat_score = $21, exacerbations_last_12m = $22, \
            hospitalisations_last_12m = $23, last_exacerbation_date = $24, \
            rescue_pack_courses = $25, smoking_status = $26, pack_years = $27, \
            cessation_support_offered = $28, inhaled_therapy = $29, device_type = $30, \
            inhaler_technique_checked = $31, inhaler_technique_adequate = $32, adherence \
            = $33, influenza_vaccine = $34, pneumococcal_vaccine = $35, covid_vaccine = \
            $36, pulmonary_rehab_status = $37, oxygen_use = $38, resting_spo2 = $39, \
            comorbidities = $40, self_management_plan = $41, rescue_pack_supplied = $42, \
            next_review_interval = $43, clinician_note = $44, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($45::timestamptz IS NULL OR updated_at = $45) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.reviewed_at)
        .bind(&self.review_type)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.diagnosis_year)
        .bind(&self.spirometry_confirmed)
        .bind(&self.exposure_notes)
        .bind(self.fev1_litres)
        .bind(self.fev1_percent_predicted)
        .bind(self.fvc_litres)
        .bind(self.fev1_fvc_ratio)
        .bind(self.spirometry_date)
        .bind(self.mrc_grade)
        .bind(self.mmrc_grade)
        .bind(self.cat_score)
        .bind(self.exacerbations_last_12m)
        .bind(self.hospitalisations_last_12m)
        .bind(self.last_exacerbation_date)
        .bind(self.rescue_pack_courses)
        .bind(&self.smoking_status)
        .bind(self.pack_years)
        .bind(&self.cessation_support_offered)
        .bind(&self.inhaled_therapy)
        .bind(&self.device_type)
        .bind(&self.inhaler_technique_checked)
        .bind(&self.inhaler_technique_adequate)
        .bind(&self.adherence)
        .bind(&self.influenza_vaccine)
        .bind(&self.pneumococcal_vaccine)
        .bind(&self.covid_vaccine)
        .bind(&self.pulmonary_rehab_status)
        .bind(&self.oxygen_use)
        .bind(self.resting_spo2)
        .bind(&self.comorbidities)
        .bind(&self.self_management_plan)
        .bind(&self.rescue_pack_supplied)
        .bind(&self.next_review_interval)
        .bind(&self.clinician_note)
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
    pub review_type: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub diagnosis_year: PatchNullable<i32>,
    #[serde(default)]
    pub spirometry_confirmed: PatchValue<String>,
    #[serde(default)]
    pub exposure_notes: PatchValue<String>,
    #[serde(default)]
    pub fev1_litres: PatchNullable<f64>,
    #[serde(default)]
    pub fev1_percent_predicted: PatchNullable<f64>,
    #[serde(default)]
    pub fvc_litres: PatchNullable<f64>,
    #[serde(default)]
    pub fev1_fvc_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub spirometry_date: PatchNullable<Date>,
    #[serde(default)]
    pub mrc_grade: PatchNullable<i32>,
    #[serde(default)]
    pub mmrc_grade: PatchNullable<i32>,
    #[serde(default)]
    pub cat_score: PatchNullable<i32>,
    #[serde(default)]
    pub exacerbations_last_12m: PatchNullable<i32>,
    #[serde(default)]
    pub hospitalisations_last_12m: PatchNullable<i32>,
    #[serde(default)]
    pub last_exacerbation_date: PatchNullable<Date>,
    #[serde(default)]
    pub rescue_pack_courses: PatchNullable<i32>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub pack_years: PatchNullable<f64>,
    #[serde(default)]
    pub cessation_support_offered: PatchValue<String>,
    #[serde(default)]
    pub inhaled_therapy: PatchValue<String>,
    #[serde(default)]
    pub device_type: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_checked: PatchValue<String>,
    #[serde(default)]
    pub inhaler_technique_adequate: PatchValue<String>,
    #[serde(default)]
    pub adherence: PatchValue<String>,
    #[serde(default)]
    pub influenza_vaccine: PatchValue<String>,
    #[serde(default)]
    pub pneumococcal_vaccine: PatchValue<String>,
    #[serde(default)]
    pub covid_vaccine: PatchValue<String>,
    #[serde(default)]
    pub pulmonary_rehab_status: PatchValue<String>,
    #[serde(default)]
    pub oxygen_use: PatchValue<String>,
    #[serde(default)]
    pub resting_spo2: PatchNullable<i32>,
    #[serde(default)]
    pub comorbidities: PatchValue<String>,
    #[serde(default)]
    pub self_management_plan: PatchValue<String>,
    #[serde(default)]
    pub rescue_pack_supplied: PatchValue<String>,
    #[serde(default)]
    pub next_review_interval: PatchValue<String>,
    #[serde(default)]
    pub clinician_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            clinician_name: self.clinician_name.apply(current.clinician_name),
            clinician_role: self.clinician_role.apply(current.clinician_role),
            reviewed_at: self.reviewed_at.apply(current.reviewed_at),
            review_type: self.review_type.apply(current.review_type),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            diagnosis_year: self.diagnosis_year.apply(current.diagnosis_year),
            spirometry_confirmed: self.spirometry_confirmed.apply(current.spirometry_confirmed),
            exposure_notes: self.exposure_notes.apply(current.exposure_notes),
            fev1_litres: self.fev1_litres.apply(current.fev1_litres),
            fev1_percent_predicted: self.fev1_percent_predicted.apply(current.fev1_percent_predicted),
            fvc_litres: self.fvc_litres.apply(current.fvc_litres),
            fev1_fvc_ratio: self.fev1_fvc_ratio.apply(current.fev1_fvc_ratio),
            spirometry_date: self.spirometry_date.apply(current.spirometry_date),
            mrc_grade: self.mrc_grade.apply(current.mrc_grade),
            mmrc_grade: self.mmrc_grade.apply(current.mmrc_grade),
            cat_score: self.cat_score.apply(current.cat_score),
            exacerbations_last_12m: self.exacerbations_last_12m.apply(current.exacerbations_last_12m),
            hospitalisations_last_12m: self.hospitalisations_last_12m.apply(current.hospitalisations_last_12m),
            last_exacerbation_date: self.last_exacerbation_date.apply(current.last_exacerbation_date),
            rescue_pack_courses: self.rescue_pack_courses.apply(current.rescue_pack_courses),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            pack_years: self.pack_years.apply(current.pack_years),
            cessation_support_offered: self.cessation_support_offered.apply(current.cessation_support_offered),
            inhaled_therapy: self.inhaled_therapy.apply(current.inhaled_therapy),
            device_type: self.device_type.apply(current.device_type),
            inhaler_technique_checked: self.inhaler_technique_checked.apply(current.inhaler_technique_checked),
            inhaler_technique_adequate: self.inhaler_technique_adequate.apply(current.inhaler_technique_adequate),
            adherence: self.adherence.apply(current.adherence),
            influenza_vaccine: self.influenza_vaccine.apply(current.influenza_vaccine),
            pneumococcal_vaccine: self.pneumococcal_vaccine.apply(current.pneumococcal_vaccine),
            covid_vaccine: self.covid_vaccine.apply(current.covid_vaccine),
            pulmonary_rehab_status: self.pulmonary_rehab_status.apply(current.pulmonary_rehab_status),
            oxygen_use: self.oxygen_use.apply(current.oxygen_use),
            resting_spo2: self.resting_spo2.apply(current.resting_spo2),
            comorbidities: self.comorbidities.apply(current.comorbidities),
            self_management_plan: self.self_management_plan.apply(current.self_management_plan),
            rescue_pack_supplied: self.rescue_pack_supplied.apply(current.rescue_pack_supplied),
            next_review_interval: self.next_review_interval.apply(current.next_review_interval),
            clinician_note: self.clinician_note.apply(current.clinician_note),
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
        .prefix("api/chronic-obstructive-pulmonary-disease-review/chronic_obstructive_pulmonary_disease_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
