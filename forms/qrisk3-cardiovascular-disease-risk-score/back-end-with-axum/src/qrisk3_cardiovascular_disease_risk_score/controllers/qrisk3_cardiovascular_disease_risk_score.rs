#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use axum::Extension;

use crate::models::qrisk3_cardiovascular_disease_risk_scores::Model;
use crate::support::auth::{AuthPrincipal, forbidden, principal_from_ext};
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub clinician_name: String,
    pub clinician_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub patient_identifier: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub age: Option<f64>,
    pub sex: String,
    pub ethnicity: String,
    #[validate(range(min = -999.999, max = 999.999))]
    pub townsend_score: Option<f64>,
    pub postcode: String,
    pub smoking_status: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub body_mass_index: Option<f64>,
    pub diabetes_status: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub cholesterol_hdl_ratio: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub systolic_blood_pressure: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub systolic_blood_pressure_sd: Option<f64>,
    pub on_blood_pressure_treatment: String,
    pub family_history_chd: String,
    pub atrial_fibrillation: String,
    pub chronic_kidney_disease_stage: String,
    pub migraine: String,
    pub rheumatoid_arthritis: String,
    pub systemic_lupus_erythematosus: String,
    pub severe_mental_illness: String,
    pub erectile_dysfunction: String,
    pub on_atypical_antipsychotics: String,
    pub on_corticosteroids: String,
    pub has_established_cvd: String,
    pub has_familial_hypercholesterolaemia: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO qrisk3_cardiovascular_disease_risk_scores (clinician_name, \
            clinician_role, assessed_at, care_setting, patient_identifier, age, sex, \
            ethnicity, townsend_score, postcode, smoking_status, body_mass_index, \
            diabetes_status, cholesterol_hdl_ratio, systolic_blood_pressure, \
            systolic_blood_pressure_sd, on_blood_pressure_treatment, family_history_chd, \
            atrial_fibrillation, chronic_kidney_disease_stage, migraine, \
            rheumatoid_arthritis, systemic_lupus_erythematosus, severe_mental_illness, \
            erectile_dysfunction, on_atypical_antipsychotics, on_corticosteroids, \
            has_established_cvd, has_familial_hypercholesterolaemia, clinical_note, \
            patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, \
            $28, $29, $30, $31, $32) RETURNING *",
        )
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.patient_identifier)
        .bind(self.age)
        .bind(&self.sex)
        .bind(&self.ethnicity)
        .bind(self.townsend_score)
        .bind(&self.postcode)
        .bind(&self.smoking_status)
        .bind(self.body_mass_index)
        .bind(&self.diabetes_status)
        .bind(self.cholesterol_hdl_ratio)
        .bind(self.systolic_blood_pressure)
        .bind(self.systolic_blood_pressure_sd)
        .bind(&self.on_blood_pressure_treatment)
        .bind(&self.family_history_chd)
        .bind(&self.atrial_fibrillation)
        .bind(&self.chronic_kidney_disease_stage)
        .bind(&self.migraine)
        .bind(&self.rheumatoid_arthritis)
        .bind(&self.systemic_lupus_erythematosus)
        .bind(&self.severe_mental_illness)
        .bind(&self.erectile_dysfunction)
        .bind(&self.on_atypical_antipsychotics)
        .bind(&self.on_corticosteroids)
        .bind(&self.has_established_cvd)
        .bind(&self.has_familial_hypercholesterolaemia)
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
            "UPDATE qrisk3_cardiovascular_disease_risk_scores SET clinician_name = $2, \
            clinician_role = $3, assessed_at = $4, care_setting = $5, patient_identifier \
            = $6, age = $7, sex = $8, ethnicity = $9, townsend_score = $10, postcode = \
            $11, smoking_status = $12, body_mass_index = $13, diabetes_status = $14, \
            cholesterol_hdl_ratio = $15, systolic_blood_pressure = $16, \
            systolic_blood_pressure_sd = $17, on_blood_pressure_treatment = $18, \
            family_history_chd = $19, atrial_fibrillation = $20, \
            chronic_kidney_disease_stage = $21, migraine = $22, rheumatoid_arthritis = \
            $23, systemic_lupus_erythematosus = $24, severe_mental_illness = $25, \
            erectile_dysfunction = $26, on_atypical_antipsychotics = $27, \
            on_corticosteroids = $28, has_established_cvd = $29, \
            has_familial_hypercholesterolaemia = $30, clinical_note = $31, patient_id = \
            $32, clinician_id = $33, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($34::timestamptz IS NULL OR updated_at = $34) RETURNING *",
        )
        .bind(id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.patient_identifier)
        .bind(self.age)
        .bind(&self.sex)
        .bind(&self.ethnicity)
        .bind(self.townsend_score)
        .bind(&self.postcode)
        .bind(&self.smoking_status)
        .bind(self.body_mass_index)
        .bind(&self.diabetes_status)
        .bind(self.cholesterol_hdl_ratio)
        .bind(self.systolic_blood_pressure)
        .bind(self.systolic_blood_pressure_sd)
        .bind(&self.on_blood_pressure_treatment)
        .bind(&self.family_history_chd)
        .bind(&self.atrial_fibrillation)
        .bind(&self.chronic_kidney_disease_stage)
        .bind(&self.migraine)
        .bind(&self.rheumatoid_arthritis)
        .bind(&self.systemic_lupus_erythematosus)
        .bind(&self.severe_mental_illness)
        .bind(&self.erectile_dysfunction)
        .bind(&self.on_atypical_antipsychotics)
        .bind(&self.on_corticosteroids)
        .bind(&self.has_established_cvd)
        .bind(&self.has_familial_hypercholesterolaemia)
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
    principal: Option<Extension<AuthPrincipal>>,
) -> Result<Response> {
    let principal = principal_from_ext(principal);
    let page = cursor_page(&ctx, &uri)?;
    let rows: Vec<Model> = if let Some(pid) = principal.patient_scope() {
        let (limit, offset) = page.bounds();
        sqlx::query_as(
            "SELECT * FROM qrisk3_cardiovascular_disease_risk_scores \
             WHERE deleted_at IS NULL AND patient_id = $1 ORDER BY id LIMIT $2 OFFSET $3",
        )
        .bind(pid)
        .bind(limit)
        .bind(offset)
        .fetch_all(&db(&ctx))
        .await?
    } else {
        Model::page(&db(&ctx), &page).await?
    };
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
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age: PatchNullable<f64>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub ethnicity: PatchValue<String>,
    #[serde(default)]
    pub townsend_score: PatchNullable<f64>,
    #[serde(default)]
    pub postcode: PatchValue<String>,
    #[serde(default)]
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub body_mass_index: PatchNullable<f64>,
    #[serde(default)]
    pub diabetes_status: PatchValue<String>,
    #[serde(default)]
    pub cholesterol_hdl_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<f64>,
    #[serde(default)]
    pub systolic_blood_pressure_sd: PatchNullable<f64>,
    #[serde(default)]
    pub on_blood_pressure_treatment: PatchValue<String>,
    #[serde(default)]
    pub family_history_chd: PatchValue<String>,
    #[serde(default)]
    pub atrial_fibrillation: PatchValue<String>,
    #[serde(default)]
    pub chronic_kidney_disease_stage: PatchValue<String>,
    #[serde(default)]
    pub migraine: PatchValue<String>,
    #[serde(default)]
    pub rheumatoid_arthritis: PatchValue<String>,
    #[serde(default)]
    pub systemic_lupus_erythematosus: PatchValue<String>,
    #[serde(default)]
    pub severe_mental_illness: PatchValue<String>,
    #[serde(default)]
    pub erectile_dysfunction: PatchValue<String>,
    #[serde(default)]
    pub on_atypical_antipsychotics: PatchValue<String>,
    #[serde(default)]
    pub on_corticosteroids: PatchValue<String>,
    #[serde(default)]
    pub has_established_cvd: PatchValue<String>,
    #[serde(default)]
    pub has_familial_hypercholesterolaemia: PatchValue<String>,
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
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age: self.age.apply(current.age),
            sex: self.sex.apply(current.sex),
            ethnicity: self.ethnicity.apply(current.ethnicity),
            townsend_score: self.townsend_score.apply(current.townsend_score),
            postcode: self.postcode.apply(current.postcode),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            body_mass_index: self.body_mass_index.apply(current.body_mass_index),
            diabetes_status: self.diabetes_status.apply(current.diabetes_status),
            cholesterol_hdl_ratio: self
                .cholesterol_hdl_ratio
                .apply(current.cholesterol_hdl_ratio),
            systolic_blood_pressure: self
                .systolic_blood_pressure
                .apply(current.systolic_blood_pressure),
            systolic_blood_pressure_sd: self
                .systolic_blood_pressure_sd
                .apply(current.systolic_blood_pressure_sd),
            on_blood_pressure_treatment: self
                .on_blood_pressure_treatment
                .apply(current.on_blood_pressure_treatment),
            family_history_chd: self.family_history_chd.apply(current.family_history_chd),
            atrial_fibrillation: self.atrial_fibrillation.apply(current.atrial_fibrillation),
            chronic_kidney_disease_stage: self
                .chronic_kidney_disease_stage
                .apply(current.chronic_kidney_disease_stage),
            migraine: self.migraine.apply(current.migraine),
            rheumatoid_arthritis: self
                .rheumatoid_arthritis
                .apply(current.rheumatoid_arthritis),
            systemic_lupus_erythematosus: self
                .systemic_lupus_erythematosus
                .apply(current.systemic_lupus_erythematosus),
            severe_mental_illness: self
                .severe_mental_illness
                .apply(current.severe_mental_illness),
            erectile_dysfunction: self
                .erectile_dysfunction
                .apply(current.erectile_dysfunction),
            on_atypical_antipsychotics: self
                .on_atypical_antipsychotics
                .apply(current.on_atypical_antipsychotics),
            on_corticosteroids: self.on_corticosteroids.apply(current.on_corticosteroids),
            has_established_cvd: self.has_established_cvd.apply(current.has_established_cvd),
            has_familial_hypercholesterolaemia: self
                .has_familial_hypercholesterolaemia
                .apply(current.has_familial_hypercholesterolaemia),
            clinical_note: self.clinical_note.apply(current.clinical_note),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
        }
    }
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
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

#[debug_handler]
pub async fn get_one(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    principal: Option<Extension<AuthPrincipal>>,
) -> Result<Response> {
    let principal = principal_from_ext(principal);
    let item = load_item(&ctx, id).await?;
    if !principal.can_read_patient(item.patient_id) {
        return Err(forbidden("Not authorized to access another patient's assessment"));
    }
    format::json(item)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_scores/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
