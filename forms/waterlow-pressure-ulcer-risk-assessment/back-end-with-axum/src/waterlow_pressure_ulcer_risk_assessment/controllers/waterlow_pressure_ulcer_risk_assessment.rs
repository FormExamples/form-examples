#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::waterlow_pressure_ulcer_risk_assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub nurse_name: String,
    pub nurse_role: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub assessment_reason: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    pub build_weight_for_height: String,
    pub skin_type: String,
    pub continence: String,
    pub mobility: String,
    pub tissue_malnutrition: String,
    pub neurological_deficit: String,
    pub major_surgery_trauma: String,
    pub medication: String,
    pub existing_pressure_damage: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
    #[serde(default)]
    pub recent_weight_loss: Option<String>,
    #[serde(default)]
    pub weight_loss_amount: Option<String>,
    #[serde(default)]
    pub eating_poorly: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO waterlow_pressure_ulcer_risk_assessments (patient_id, \
            clinician_id, nurse_name, nurse_role, assessed_at, care_setting, \
            assessment_reason, patient_identifier, age_band, sex, \
            build_weight_for_height, skin_type, continence, mobility, \
            tissue_malnutrition, neurological_deficit, major_surgery_trauma, medication, \
            existing_pressure_damage, clinical_note, recent_weight_loss, \
            weight_loss_amount, eating_poorly) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, COALESCE($21, \
            ''), COALESCE($22, ''), COALESCE($23, '')) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.nurse_name)
        .bind(&self.nurse_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.assessment_reason)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.build_weight_for_height)
        .bind(&self.skin_type)
        .bind(&self.continence)
        .bind(&self.mobility)
        .bind(&self.tissue_malnutrition)
        .bind(&self.neurological_deficit)
        .bind(&self.major_surgery_trauma)
        .bind(&self.medication)
        .bind(&self.existing_pressure_damage)
        .bind(&self.clinical_note)
        .bind(&self.recent_weight_loss)
        .bind(&self.weight_loss_amount)
        .bind(&self.eating_poorly)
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
            "UPDATE waterlow_pressure_ulcer_risk_assessments SET patient_id = $2, \
            clinician_id = $3, nurse_name = $4, nurse_role = $5, assessed_at = $6, \
            care_setting = $7, assessment_reason = $8, patient_identifier = $9, age_band \
            = $10, sex = $11, build_weight_for_height = $12, skin_type = $13, continence \
            = $14, mobility = $15, tissue_malnutrition = $16, neurological_deficit = \
            $17, major_surgery_trauma = $18, medication = $19, existing_pressure_damage \
            = $20, clinical_note = $21, recent_weight_loss = COALESCE($22, \
            recent_weight_loss), weight_loss_amount = COALESCE($23, weight_loss_amount), \
            eating_poorly = COALESCE($24, eating_poorly), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($25::timestamptz IS NULL OR updated_at = $25) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.nurse_name)
        .bind(&self.nurse_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.assessment_reason)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(&self.build_weight_for_height)
        .bind(&self.skin_type)
        .bind(&self.continence)
        .bind(&self.mobility)
        .bind(&self.tissue_malnutrition)
        .bind(&self.neurological_deficit)
        .bind(&self.major_surgery_trauma)
        .bind(&self.medication)
        .bind(&self.existing_pressure_damage)
        .bind(&self.clinical_note)
        .bind(&self.recent_weight_loss)
        .bind(&self.weight_loss_amount)
        .bind(&self.eating_poorly)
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
    pub nurse_name: PatchValue<String>,
    #[serde(default)]
    pub nurse_role: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub assessment_reason: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub build_weight_for_height: PatchValue<String>,
    #[serde(default)]
    pub skin_type: PatchValue<String>,
    #[serde(default)]
    pub continence: PatchValue<String>,
    #[serde(default)]
    pub mobility: PatchValue<String>,
    #[serde(default)]
    pub tissue_malnutrition: PatchValue<String>,
    #[serde(default)]
    pub neurological_deficit: PatchValue<String>,
    #[serde(default)]
    pub major_surgery_trauma: PatchValue<String>,
    #[serde(default)]
    pub medication: PatchValue<String>,
    #[serde(default)]
    pub existing_pressure_damage: PatchValue<String>,
    #[serde(default)]
    pub clinical_note: PatchValue<String>,
    #[serde(default)]
    pub recent_weight_loss: PatchValue<String>,
    #[serde(default)]
    pub weight_loss_amount: PatchValue<String>,
    #[serde(default)]
    pub eating_poorly: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            nurse_name: self.nurse_name.apply(current.nurse_name),
            nurse_role: self.nurse_role.apply(current.nurse_role),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            assessment_reason: self.assessment_reason.apply(current.assessment_reason),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            build_weight_for_height: self.build_weight_for_height.apply(current.build_weight_for_height),
            skin_type: self.skin_type.apply(current.skin_type),
            continence: self.continence.apply(current.continence),
            mobility: self.mobility.apply(current.mobility),
            tissue_malnutrition: self.tissue_malnutrition.apply(current.tissue_malnutrition),
            neurological_deficit: self.neurological_deficit.apply(current.neurological_deficit),
            major_surgery_trauma: self.major_surgery_trauma.apply(current.major_surgery_trauma),
            medication: self.medication.apply(current.medication),
            existing_pressure_damage: self.existing_pressure_damage.apply(current.existing_pressure_damage),
            clinical_note: self.clinical_note.apply(current.clinical_note),
            recent_weight_loss: Some(self.recent_weight_loss.apply(current.recent_weight_loss)),
            weight_loss_amount: Some(self.weight_loss_amount.apply(current.weight_loss_amount)),
            eating_poorly: Some(self.eating_poorly.apply(current.eating_poorly)),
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
        .prefix("api/waterlow-pressure-ulcer-risk-assessment/waterlow_pressure_ulcer_risk_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
