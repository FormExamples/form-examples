#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_certificate_of_cause_of_deaths::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(length(max = TEXT_MAX))]
    pub certifying_doctor_name: String,
    pub certifying_doctor_grade: String,
    pub gmc_reference: String,
    #[validate(length(max = TEXT_MAX))]
    pub place_of_certification: String,
    #[validate(custom(function = "plausible_date"))]
    pub certification_date: Option<Date>,
    pub attended_deceased: String,
    #[validate(custom(function = "plausible_date"))]
    pub last_seen_alive_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub deceased_name: String,
    pub sex: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    pub age_years: Option<i32>,
    pub patient_identifier: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_death: Option<Date>,
    pub time_of_death: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub place_of_death: String,
    pub seen_after_death_by: String,
    #[validate(length(max = TEXT_MAX))]
    pub cause_ia_condition: String,
    #[validate(length(max = TEXT_MAX))]
    pub cause_ia_interval: String,
    #[validate(length(max = TEXT_MAX))]
    pub cause_ib_condition: String,
    #[validate(length(max = TEXT_MAX))]
    pub cause_ib_interval: String,
    #[validate(length(max = TEXT_MAX))]
    pub cause_ic_condition: String,
    #[validate(length(max = TEXT_MAX))]
    pub cause_ic_interval: String,
    #[validate(length(max = TEXT_MAX))]
    pub part_ii_conditions: String,
    #[validate(length(max = TEXT_MAX))]
    pub part_ii_interval: String,
    pub referred_to_coroner: String,
    pub coroner_reason: String,
    pub medical_examiner_status: String,
    #[validate(length(max = TEXT_MAX))]
    pub certifier_note: String,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub qualifications: Option<String>,
    #[serde(default)]
    pub attendance_mode: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub ethnicity: Option<String>,
    #[serde(default)]
    pub pregnancy_status: Option<String>,
    #[serde(default)]
    pub implanted_device_status: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub implanted_devices: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub cause_id_condition: Option<String>,
    #[serde(default)]
    #[validate(length(max = TEXT_MAX))]
    pub cause_id_interval: Option<String>,
    #[serde(default)]
    pub bereaved_family_discussed: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_certificate_of_cause_of_deaths (patient_id, \
            clinician_id, certifying_doctor_name, certifying_doctor_grade, \
            gmc_reference, place_of_certification, certification_date, \
            attended_deceased, last_seen_alive_date, deceased_name, sex, date_of_birth, \
            age_years, patient_identifier, date_of_death, time_of_death, place_of_death, \
            seen_after_death_by, cause_ia_condition, cause_ia_interval, \
            cause_ib_condition, cause_ib_interval, cause_ic_condition, \
            cause_ic_interval, part_ii_conditions, part_ii_interval, \
            referred_to_coroner, coroner_reason, medical_examiner_status, \
            certifier_note, qualifications, attendance_mode, ethnicity, \
            pregnancy_status, implanted_device_status, implanted_devices, \
            cause_id_condition, cause_id_interval, bereaved_family_discussed) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, \
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, \
            COALESCE($31, ''), COALESCE($32, ''), COALESCE($33, ''), COALESCE($34, ''), \
            COALESCE($35, ''), COALESCE($36, ''), COALESCE($37, ''), COALESCE($38, ''), \
            COALESCE($39, '')) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.certifying_doctor_name)
        .bind(&self.certifying_doctor_grade)
        .bind(&self.gmc_reference)
        .bind(&self.place_of_certification)
        .bind(self.certification_date)
        .bind(&self.attended_deceased)
        .bind(self.last_seen_alive_date)
        .bind(&self.deceased_name)
        .bind(&self.sex)
        .bind(self.date_of_birth)
        .bind(self.age_years)
        .bind(&self.patient_identifier)
        .bind(self.date_of_death)
        .bind(&self.time_of_death)
        .bind(&self.place_of_death)
        .bind(&self.seen_after_death_by)
        .bind(&self.cause_ia_condition)
        .bind(&self.cause_ia_interval)
        .bind(&self.cause_ib_condition)
        .bind(&self.cause_ib_interval)
        .bind(&self.cause_ic_condition)
        .bind(&self.cause_ic_interval)
        .bind(&self.part_ii_conditions)
        .bind(&self.part_ii_interval)
        .bind(&self.referred_to_coroner)
        .bind(&self.coroner_reason)
        .bind(&self.medical_examiner_status)
        .bind(&self.certifier_note)
        .bind(&self.qualifications)
        .bind(&self.attendance_mode)
        .bind(&self.ethnicity)
        .bind(&self.pregnancy_status)
        .bind(&self.implanted_device_status)
        .bind(&self.implanted_devices)
        .bind(&self.cause_id_condition)
        .bind(&self.cause_id_interval)
        .bind(&self.bereaved_family_discussed)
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
            "UPDATE medical_certificate_of_cause_of_deaths SET patient_id = $2, \
            clinician_id = $3, certifying_doctor_name = $4, certifying_doctor_grade = \
            $5, gmc_reference = $6, place_of_certification = $7, certification_date = \
            $8, attended_deceased = $9, last_seen_alive_date = $10, deceased_name = $11, \
            sex = $12, date_of_birth = $13, age_years = $14, patient_identifier = $15, \
            date_of_death = $16, time_of_death = $17, place_of_death = $18, \
            seen_after_death_by = $19, cause_ia_condition = $20, cause_ia_interval = \
            $21, cause_ib_condition = $22, cause_ib_interval = $23, cause_ic_condition = \
            $24, cause_ic_interval = $25, part_ii_conditions = $26, part_ii_interval = \
            $27, referred_to_coroner = $28, coroner_reason = $29, \
            medical_examiner_status = $30, certifier_note = $31, qualifications = \
            COALESCE($32, qualifications), attendance_mode = COALESCE($33, \
            attendance_mode), ethnicity = COALESCE($34, ethnicity), pregnancy_status = \
            COALESCE($35, pregnancy_status), implanted_device_status = COALESCE($36, \
            implanted_device_status), implanted_devices = COALESCE($37, \
            implanted_devices), cause_id_condition = COALESCE($38, cause_id_condition), \
            cause_id_interval = COALESCE($39, cause_id_interval), \
            bereaved_family_discussed = COALESCE($40, bereaved_family_discussed), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($41::timestamptz IS NULL OR updated_at = $41) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.certifying_doctor_name)
        .bind(&self.certifying_doctor_grade)
        .bind(&self.gmc_reference)
        .bind(&self.place_of_certification)
        .bind(self.certification_date)
        .bind(&self.attended_deceased)
        .bind(self.last_seen_alive_date)
        .bind(&self.deceased_name)
        .bind(&self.sex)
        .bind(self.date_of_birth)
        .bind(self.age_years)
        .bind(&self.patient_identifier)
        .bind(self.date_of_death)
        .bind(&self.time_of_death)
        .bind(&self.place_of_death)
        .bind(&self.seen_after_death_by)
        .bind(&self.cause_ia_condition)
        .bind(&self.cause_ia_interval)
        .bind(&self.cause_ib_condition)
        .bind(&self.cause_ib_interval)
        .bind(&self.cause_ic_condition)
        .bind(&self.cause_ic_interval)
        .bind(&self.part_ii_conditions)
        .bind(&self.part_ii_interval)
        .bind(&self.referred_to_coroner)
        .bind(&self.coroner_reason)
        .bind(&self.medical_examiner_status)
        .bind(&self.certifier_note)
        .bind(&self.qualifications)
        .bind(&self.attendance_mode)
        .bind(&self.ethnicity)
        .bind(&self.pregnancy_status)
        .bind(&self.implanted_device_status)
        .bind(&self.implanted_devices)
        .bind(&self.cause_id_condition)
        .bind(&self.cause_id_interval)
        .bind(&self.bereaved_family_discussed)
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
    pub certifying_doctor_name: PatchValue<String>,
    #[serde(default)]
    pub certifying_doctor_grade: PatchValue<String>,
    #[serde(default)]
    pub gmc_reference: PatchValue<String>,
    #[serde(default)]
    pub place_of_certification: PatchValue<String>,
    #[serde(default)]
    pub certification_date: PatchNullable<Date>,
    #[serde(default)]
    pub attended_deceased: PatchValue<String>,
    #[serde(default)]
    pub last_seen_alive_date: PatchNullable<Date>,
    #[serde(default)]
    pub deceased_name: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub age_years: PatchNullable<i32>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub date_of_death: PatchNullable<Date>,
    #[serde(default)]
    pub time_of_death: PatchNullable<String>,
    #[serde(default)]
    pub place_of_death: PatchValue<String>,
    #[serde(default)]
    pub seen_after_death_by: PatchValue<String>,
    #[serde(default)]
    pub cause_ia_condition: PatchValue<String>,
    #[serde(default)]
    pub cause_ia_interval: PatchValue<String>,
    #[serde(default)]
    pub cause_ib_condition: PatchValue<String>,
    #[serde(default)]
    pub cause_ib_interval: PatchValue<String>,
    #[serde(default)]
    pub cause_ic_condition: PatchValue<String>,
    #[serde(default)]
    pub cause_ic_interval: PatchValue<String>,
    #[serde(default)]
    pub part_ii_conditions: PatchValue<String>,
    #[serde(default)]
    pub part_ii_interval: PatchValue<String>,
    #[serde(default)]
    pub referred_to_coroner: PatchValue<String>,
    #[serde(default)]
    pub coroner_reason: PatchValue<String>,
    #[serde(default)]
    pub medical_examiner_status: PatchValue<String>,
    #[serde(default)]
    pub certifier_note: PatchValue<String>,
    #[serde(default)]
    pub qualifications: PatchValue<String>,
    #[serde(default)]
    pub attendance_mode: PatchValue<String>,
    #[serde(default)]
    pub ethnicity: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
    #[serde(default)]
    pub implanted_device_status: PatchValue<String>,
    #[serde(default)]
    pub implanted_devices: PatchValue<String>,
    #[serde(default)]
    pub cause_id_condition: PatchValue<String>,
    #[serde(default)]
    pub cause_id_interval: PatchValue<String>,
    #[serde(default)]
    pub bereaved_family_discussed: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            certifying_doctor_name: self.certifying_doctor_name.apply(current.certifying_doctor_name),
            certifying_doctor_grade: self.certifying_doctor_grade.apply(current.certifying_doctor_grade),
            gmc_reference: self.gmc_reference.apply(current.gmc_reference),
            place_of_certification: self.place_of_certification.apply(current.place_of_certification),
            certification_date: self.certification_date.apply(current.certification_date),
            attended_deceased: self.attended_deceased.apply(current.attended_deceased),
            last_seen_alive_date: self.last_seen_alive_date.apply(current.last_seen_alive_date),
            deceased_name: self.deceased_name.apply(current.deceased_name),
            sex: self.sex.apply(current.sex),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            age_years: self.age_years.apply(current.age_years),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            date_of_death: self.date_of_death.apply(current.date_of_death),
            time_of_death: self.time_of_death.apply(current.time_of_death),
            place_of_death: self.place_of_death.apply(current.place_of_death),
            seen_after_death_by: self.seen_after_death_by.apply(current.seen_after_death_by),
            cause_ia_condition: self.cause_ia_condition.apply(current.cause_ia_condition),
            cause_ia_interval: self.cause_ia_interval.apply(current.cause_ia_interval),
            cause_ib_condition: self.cause_ib_condition.apply(current.cause_ib_condition),
            cause_ib_interval: self.cause_ib_interval.apply(current.cause_ib_interval),
            cause_ic_condition: self.cause_ic_condition.apply(current.cause_ic_condition),
            cause_ic_interval: self.cause_ic_interval.apply(current.cause_ic_interval),
            part_ii_conditions: self.part_ii_conditions.apply(current.part_ii_conditions),
            part_ii_interval: self.part_ii_interval.apply(current.part_ii_interval),
            referred_to_coroner: self.referred_to_coroner.apply(current.referred_to_coroner),
            coroner_reason: self.coroner_reason.apply(current.coroner_reason),
            medical_examiner_status: self.medical_examiner_status.apply(current.medical_examiner_status),
            certifier_note: self.certifier_note.apply(current.certifier_note),
            qualifications: Some(self.qualifications.apply(current.qualifications)),
            attendance_mode: Some(self.attendance_mode.apply(current.attendance_mode)),
            ethnicity: Some(self.ethnicity.apply(current.ethnicity)),
            pregnancy_status: Some(self.pregnancy_status.apply(current.pregnancy_status)),
            implanted_device_status: Some(self.implanted_device_status.apply(current.implanted_device_status)),
            implanted_devices: Some(self.implanted_devices.apply(current.implanted_devices)),
            cause_id_condition: Some(self.cause_id_condition.apply(current.cause_id_condition)),
            cause_id_interval: Some(self.cause_id_interval.apply(current.cause_id_interval)),
            bereaved_family_discussed: Some(self.bereaved_family_discussed.apply(current.bereaved_family_discussed)),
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
        .prefix("api/medical-certificate-of-cause-of-death/medical_certificate_of_cause_of_deaths/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
