#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessments::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub status: String,
    pub age_of_onset: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub known_allergens: String,
    pub family_history_of_atopy: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_atopy_details: String,
    pub family_history_of_allergy: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_allergy_details: String,
    pub pollen_allergy: String,
    pub dust_mite_allergy: String,
    pub mould_allergy: String,
    pub animal_dander_allergy: String,
    pub latex_allergy: String,
    pub insect_sting_allergy: String,
    pub insect_sting_severity: String,
    pub seasonal_pattern: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_environmental_allergens: String,
    pub asthma: String,
    pub asthma_severity: String,
    pub eczema: String,
    pub eczema_severity: String,
    pub rhinitis: String,
    pub rhinitis_severity: String,
    pub eosinophilic_oesophagitis: String,
    pub mast_cell_disorders: String,
    #[validate(length(max = TEXT_MAX))]
    pub mast_cell_details: String,
    pub mental_health_impact: String,
    #[validate(length(max = TEXT_MAX))]
    pub mental_health_details: String,
    pub quality_of_life_score: Option<i32>,
    pub school_work_impact: String,
    #[validate(length(max = TEXT_MAX))]
    pub school_work_impact_details: String,
    pub emergency_action_plan_status: String,
    pub training_provided: String,
    #[validate(length(max = TEXT_MAX))]
    pub training_details: String,
    #[validate(length(max = TEXT_MAX))]
    pub follow_up_schedule: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessments (patient_id, status, age_of_onset, known_allergens, \
            family_history_of_atopy, family_atopy_details, family_history_of_allergy, \
            family_allergy_details, pollen_allergy, dust_mite_allergy, mould_allergy, \
            animal_dander_allergy, latex_allergy, insect_sting_allergy, \
            insect_sting_severity, seasonal_pattern, other_environmental_allergens, \
            asthma, asthma_severity, eczema, eczema_severity, rhinitis, \
            rhinitis_severity, eosinophilic_oesophagitis, mast_cell_disorders, \
            mast_cell_details, mental_health_impact, mental_health_details, \
            quality_of_life_score, school_work_impact, school_work_impact_details, \
            emergency_action_plan_status, training_provided, training_details, \
            follow_up_schedule) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, \
            $27, $28, $29, $30, $31, $32, $33, $34, $35) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(self.age_of_onset)
        .bind(&self.known_allergens)
        .bind(&self.family_history_of_atopy)
        .bind(&self.family_atopy_details)
        .bind(&self.family_history_of_allergy)
        .bind(&self.family_allergy_details)
        .bind(&self.pollen_allergy)
        .bind(&self.dust_mite_allergy)
        .bind(&self.mould_allergy)
        .bind(&self.animal_dander_allergy)
        .bind(&self.latex_allergy)
        .bind(&self.insect_sting_allergy)
        .bind(&self.insect_sting_severity)
        .bind(&self.seasonal_pattern)
        .bind(&self.other_environmental_allergens)
        .bind(&self.asthma)
        .bind(&self.asthma_severity)
        .bind(&self.eczema)
        .bind(&self.eczema_severity)
        .bind(&self.rhinitis)
        .bind(&self.rhinitis_severity)
        .bind(&self.eosinophilic_oesophagitis)
        .bind(&self.mast_cell_disorders)
        .bind(&self.mast_cell_details)
        .bind(&self.mental_health_impact)
        .bind(&self.mental_health_details)
        .bind(self.quality_of_life_score)
        .bind(&self.school_work_impact)
        .bind(&self.school_work_impact_details)
        .bind(&self.emergency_action_plan_status)
        .bind(&self.training_provided)
        .bind(&self.training_details)
        .bind(&self.follow_up_schedule)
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
            "UPDATE assessments SET patient_id = $2, status = $3, age_of_onset = $4, \
            known_allergens = $5, family_history_of_atopy = $6, family_atopy_details = \
            $7, family_history_of_allergy = $8, family_allergy_details = $9, \
            pollen_allergy = $10, dust_mite_allergy = $11, mould_allergy = $12, \
            animal_dander_allergy = $13, latex_allergy = $14, insect_sting_allergy = \
            $15, insect_sting_severity = $16, seasonal_pattern = $17, \
            other_environmental_allergens = $18, asthma = $19, asthma_severity = $20, \
            eczema = $21, eczema_severity = $22, rhinitis = $23, rhinitis_severity = \
            $24, eosinophilic_oesophagitis = $25, mast_cell_disorders = $26, \
            mast_cell_details = $27, mental_health_impact = $28, mental_health_details = \
            $29, quality_of_life_score = $30, school_work_impact = $31, \
            school_work_impact_details = $32, emergency_action_plan_status = $33, \
            training_provided = $34, training_details = $35, follow_up_schedule = $36, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($37::timestamptz IS NULL OR updated_at = $37) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(&self.status)
        .bind(self.age_of_onset)
        .bind(&self.known_allergens)
        .bind(&self.family_history_of_atopy)
        .bind(&self.family_atopy_details)
        .bind(&self.family_history_of_allergy)
        .bind(&self.family_allergy_details)
        .bind(&self.pollen_allergy)
        .bind(&self.dust_mite_allergy)
        .bind(&self.mould_allergy)
        .bind(&self.animal_dander_allergy)
        .bind(&self.latex_allergy)
        .bind(&self.insect_sting_allergy)
        .bind(&self.insect_sting_severity)
        .bind(&self.seasonal_pattern)
        .bind(&self.other_environmental_allergens)
        .bind(&self.asthma)
        .bind(&self.asthma_severity)
        .bind(&self.eczema)
        .bind(&self.eczema_severity)
        .bind(&self.rhinitis)
        .bind(&self.rhinitis_severity)
        .bind(&self.eosinophilic_oesophagitis)
        .bind(&self.mast_cell_disorders)
        .bind(&self.mast_cell_details)
        .bind(&self.mental_health_impact)
        .bind(&self.mental_health_details)
        .bind(self.quality_of_life_score)
        .bind(&self.school_work_impact)
        .bind(&self.school_work_impact_details)
        .bind(&self.emergency_action_plan_status)
        .bind(&self.training_provided)
        .bind(&self.training_details)
        .bind(&self.follow_up_schedule)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub age_of_onset: PatchNullable<i32>,
    #[serde(default)]
    pub known_allergens: PatchValue<String>,
    #[serde(default)]
    pub family_history_of_atopy: PatchValue<String>,
    #[serde(default)]
    pub family_atopy_details: PatchValue<String>,
    #[serde(default)]
    pub family_history_of_allergy: PatchValue<String>,
    #[serde(default)]
    pub family_allergy_details: PatchValue<String>,
    #[serde(default)]
    pub pollen_allergy: PatchValue<String>,
    #[serde(default)]
    pub dust_mite_allergy: PatchValue<String>,
    #[serde(default)]
    pub mould_allergy: PatchValue<String>,
    #[serde(default)]
    pub animal_dander_allergy: PatchValue<String>,
    #[serde(default)]
    pub latex_allergy: PatchValue<String>,
    #[serde(default)]
    pub insect_sting_allergy: PatchValue<String>,
    #[serde(default)]
    pub insect_sting_severity: PatchValue<String>,
    #[serde(default)]
    pub seasonal_pattern: PatchValue<String>,
    #[serde(default)]
    pub other_environmental_allergens: PatchValue<String>,
    #[serde(default)]
    pub asthma: PatchValue<String>,
    #[serde(default)]
    pub asthma_severity: PatchValue<String>,
    #[serde(default)]
    pub eczema: PatchValue<String>,
    #[serde(default)]
    pub eczema_severity: PatchValue<String>,
    #[serde(default)]
    pub rhinitis: PatchValue<String>,
    #[serde(default)]
    pub rhinitis_severity: PatchValue<String>,
    #[serde(default)]
    pub eosinophilic_oesophagitis: PatchValue<String>,
    #[serde(default)]
    pub mast_cell_disorders: PatchValue<String>,
    #[serde(default)]
    pub mast_cell_details: PatchValue<String>,
    #[serde(default)]
    pub mental_health_impact: PatchValue<String>,
    #[serde(default)]
    pub mental_health_details: PatchValue<String>,
    #[serde(default)]
    pub quality_of_life_score: PatchNullable<i32>,
    #[serde(default)]
    pub school_work_impact: PatchValue<String>,
    #[serde(default)]
    pub school_work_impact_details: PatchValue<String>,
    #[serde(default)]
    pub emergency_action_plan_status: PatchValue<String>,
    #[serde(default)]
    pub training_provided: PatchValue<String>,
    #[serde(default)]
    pub training_details: PatchValue<String>,
    #[serde(default)]
    pub follow_up_schedule: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            status: self.status.apply(current.status),
            age_of_onset: self.age_of_onset.apply(current.age_of_onset),
            known_allergens: self.known_allergens.apply(current.known_allergens),
            family_history_of_atopy: self.family_history_of_atopy.apply(current.family_history_of_atopy),
            family_atopy_details: self.family_atopy_details.apply(current.family_atopy_details),
            family_history_of_allergy: self.family_history_of_allergy.apply(current.family_history_of_allergy),
            family_allergy_details: self.family_allergy_details.apply(current.family_allergy_details),
            pollen_allergy: self.pollen_allergy.apply(current.pollen_allergy),
            dust_mite_allergy: self.dust_mite_allergy.apply(current.dust_mite_allergy),
            mould_allergy: self.mould_allergy.apply(current.mould_allergy),
            animal_dander_allergy: self.animal_dander_allergy.apply(current.animal_dander_allergy),
            latex_allergy: self.latex_allergy.apply(current.latex_allergy),
            insect_sting_allergy: self.insect_sting_allergy.apply(current.insect_sting_allergy),
            insect_sting_severity: self.insect_sting_severity.apply(current.insect_sting_severity),
            seasonal_pattern: self.seasonal_pattern.apply(current.seasonal_pattern),
            other_environmental_allergens: self.other_environmental_allergens.apply(current.other_environmental_allergens),
            asthma: self.asthma.apply(current.asthma),
            asthma_severity: self.asthma_severity.apply(current.asthma_severity),
            eczema: self.eczema.apply(current.eczema),
            eczema_severity: self.eczema_severity.apply(current.eczema_severity),
            rhinitis: self.rhinitis.apply(current.rhinitis),
            rhinitis_severity: self.rhinitis_severity.apply(current.rhinitis_severity),
            eosinophilic_oesophagitis: self.eosinophilic_oesophagitis.apply(current.eosinophilic_oesophagitis),
            mast_cell_disorders: self.mast_cell_disorders.apply(current.mast_cell_disorders),
            mast_cell_details: self.mast_cell_details.apply(current.mast_cell_details),
            mental_health_impact: self.mental_health_impact.apply(current.mental_health_impact),
            mental_health_details: self.mental_health_details.apply(current.mental_health_details),
            quality_of_life_score: self.quality_of_life_score.apply(current.quality_of_life_score),
            school_work_impact: self.school_work_impact.apply(current.school_work_impact),
            school_work_impact_details: self.school_work_impact_details.apply(current.school_work_impact_details),
            emergency_action_plan_status: self.emergency_action_plan_status.apply(current.emergency_action_plan_status),
            training_provided: self.training_provided.apply(current.training_provided),
            training_details: self.training_details.apply(current.training_details),
            follow_up_schedule: self.follow_up_schedule.apply(current.follow_up_schedule),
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
        .prefix("api/allergy-assessment/assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
