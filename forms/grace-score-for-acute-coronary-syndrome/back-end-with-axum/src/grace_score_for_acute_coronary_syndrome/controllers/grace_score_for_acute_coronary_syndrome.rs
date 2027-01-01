#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grace_score_for_acute_coronary_syndromes::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub clinician_name: String,
    pub clinician_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub presentation_type: String,
    pub patient_identifier: String,
    pub age_years: Option<i32>,
    pub sex: String,
    pub heart_rate: Option<i32>,
    pub systolic_blood_pressure: Option<i32>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub serum_creatinine: Option<f64>,
    pub serum_creatinine_unit: String,
    pub killip_class: String,
    pub cardiac_arrest_at_admission: String,
    pub st_segment_deviation: String,
    pub elevated_cardiac_enzymes: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO grace_score_for_acute_coronary_syndromes (patient_id, clinician_id, \
            clinician_name, clinician_role, assessed_at, care_setting, presentation_type, \
            patient_identifier, age_years, sex, heart_rate, systolic_blood_pressure, \
            serum_creatinine, serum_creatinine_unit, killip_class, \
            cardiac_arrest_at_admission, st_segment_deviation, elevated_cardiac_enzymes, \
            clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.presentation_type)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(self.heart_rate)
        .bind(self.systolic_blood_pressure)
        .bind(self.serum_creatinine)
        .bind(&self.serum_creatinine_unit)
        .bind(&self.killip_class)
        .bind(&self.cardiac_arrest_at_admission)
        .bind(&self.st_segment_deviation)
        .bind(&self.elevated_cardiac_enzymes)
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
            "UPDATE grace_score_for_acute_coronary_syndromes SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, assessed_at = \
            $6, care_setting = $7, presentation_type = $8, patient_identifier = $9, \
            age_years = $10, sex = $11, heart_rate = $12, systolic_blood_pressure = $13, \
            serum_creatinine = $14, serum_creatinine_unit = $15, killip_class = $16, \
            cardiac_arrest_at_admission = $17, st_segment_deviation = $18, \
            elevated_cardiac_enzymes = $19, clinical_note = $20, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($21::timestamptz IS NULL OR updated_at = $21) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.presentation_type)
        .bind(&self.patient_identifier)
        .bind(self.age_years)
        .bind(&self.sex)
        .bind(self.heart_rate)
        .bind(self.systolic_blood_pressure)
        .bind(self.serum_creatinine)
        .bind(&self.serum_creatinine_unit)
        .bind(&self.killip_class)
        .bind(&self.cardiac_arrest_at_admission)
        .bind(&self.st_segment_deviation)
        .bind(&self.elevated_cardiac_enzymes)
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
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub presentation_type: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_years: PatchNullable<i32>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub serum_creatinine: PatchNullable<f64>,
    #[serde(default)]
    pub serum_creatinine_unit: PatchValue<String>,
    #[serde(default)]
    pub killip_class: PatchValue<String>,
    #[serde(default)]
    pub cardiac_arrest_at_admission: PatchValue<String>,
    #[serde(default)]
    pub st_segment_deviation: PatchValue<String>,
    #[serde(default)]
    pub elevated_cardiac_enzymes: PatchValue<String>,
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
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            presentation_type: self.presentation_type.apply(current.presentation_type),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_years: self.age_years.apply(current.age_years),
            sex: self.sex.apply(current.sex),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            serum_creatinine: self.serum_creatinine.apply(current.serum_creatinine),
            serum_creatinine_unit: self.serum_creatinine_unit.apply(current.serum_creatinine_unit),
            killip_class: self.killip_class.apply(current.killip_class),
            cardiac_arrest_at_admission: self.cardiac_arrest_at_admission.apply(current.cardiac_arrest_at_admission),
            st_segment_deviation: self.st_segment_deviation.apply(current.st_segment_deviation),
            elevated_cardiac_enzymes: self.elevated_cardiac_enzymes.apply(current.elevated_cardiac_enzymes),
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
        .prefix("api/grace-score-for-acute-coronary-syndrome/grace_score_for_acute_coronary_syndromes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
