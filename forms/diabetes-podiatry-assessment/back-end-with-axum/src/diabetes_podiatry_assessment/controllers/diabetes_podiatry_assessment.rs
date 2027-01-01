#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::diabetes_podiatry_assessments::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[validate(custom(function = "plausible_date"))]
    pub assessed_at: Option<Date>,
    pub assessment_setting: String,
    pub diabetes_type: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub years_since_diagnosis: Option<f64>,
    pub on_renal_replacement_therapy: String,
    pub visual_acuity_impairment: String,
    pub self_care_ability: String,
    pub footwear_appropriate: String,
    pub right_neuropathy_status: String,
    pub right_pulses_status: String,
    pub right_deformity: String,
    pub right_callus: String,
    pub right_skin_breakdown: String,
    pub right_active_ulcer: String,
    pub right_ulcer_severity: String,
    pub right_previous_ulcer: String,
    pub right_previous_amputation: String,
    pub right_suspected_charcot: String,
    pub left_neuropathy_status: String,
    pub left_pulses_status: String,
    pub left_deformity: String,
    pub left_callus: String,
    pub left_skin_breakdown: String,
    pub left_active_ulcer: String,
    pub left_ulcer_severity: String,
    pub left_previous_ulcer: String,
    pub left_previous_amputation: String,
    pub left_suspected_charcot: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_context: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO diabetes_podiatry_assessments (patient_id, clinician_id, \
            assessed_at, assessment_setting, diabetes_type, years_since_diagnosis, \
            on_renal_replacement_therapy, visual_acuity_impairment, self_care_ability, \
            footwear_appropriate, right_neuropathy_status, right_pulses_status, \
            right_deformity, right_callus, right_skin_breakdown, right_active_ulcer, \
            right_ulcer_severity, right_previous_ulcer, right_previous_amputation, \
            right_suspected_charcot, left_neuropathy_status, left_pulses_status, \
            left_deformity, left_callus, left_skin_breakdown, left_active_ulcer, \
            left_ulcer_severity, left_previous_ulcer, left_previous_amputation, \
            left_suspected_charcot, clinical_context) VALUES ($1, $2, $3, $4, $5, $6, \
            $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, \
            $23, $24, $25, $26, $27, $28, $29, $30, $31) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.assessed_at)
        .bind(&self.assessment_setting)
        .bind(&self.diabetes_type)
        .bind(self.years_since_diagnosis)
        .bind(&self.on_renal_replacement_therapy)
        .bind(&self.visual_acuity_impairment)
        .bind(&self.self_care_ability)
        .bind(&self.footwear_appropriate)
        .bind(&self.right_neuropathy_status)
        .bind(&self.right_pulses_status)
        .bind(&self.right_deformity)
        .bind(&self.right_callus)
        .bind(&self.right_skin_breakdown)
        .bind(&self.right_active_ulcer)
        .bind(&self.right_ulcer_severity)
        .bind(&self.right_previous_ulcer)
        .bind(&self.right_previous_amputation)
        .bind(&self.right_suspected_charcot)
        .bind(&self.left_neuropathy_status)
        .bind(&self.left_pulses_status)
        .bind(&self.left_deformity)
        .bind(&self.left_callus)
        .bind(&self.left_skin_breakdown)
        .bind(&self.left_active_ulcer)
        .bind(&self.left_ulcer_severity)
        .bind(&self.left_previous_ulcer)
        .bind(&self.left_previous_amputation)
        .bind(&self.left_suspected_charcot)
        .bind(&self.clinical_context)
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
            "UPDATE diabetes_podiatry_assessments SET patient_id = $2, clinician_id = $3, \
            assessed_at = $4, assessment_setting = $5, diabetes_type = $6, \
            years_since_diagnosis = $7, on_renal_replacement_therapy = $8, \
            visual_acuity_impairment = $9, self_care_ability = $10, footwear_appropriate \
            = $11, right_neuropathy_status = $12, right_pulses_status = $13, \
            right_deformity = $14, right_callus = $15, right_skin_breakdown = $16, \
            right_active_ulcer = $17, right_ulcer_severity = $18, right_previous_ulcer = \
            $19, right_previous_amputation = $20, right_suspected_charcot = $21, \
            left_neuropathy_status = $22, left_pulses_status = $23, left_deformity = \
            $24, left_callus = $25, left_skin_breakdown = $26, left_active_ulcer = $27, \
            left_ulcer_severity = $28, left_previous_ulcer = $29, \
            left_previous_amputation = $30, left_suspected_charcot = $31, \
            clinical_context = $32, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($33::timestamptz IS NULL OR updated_at = $33) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(self.assessed_at)
        .bind(&self.assessment_setting)
        .bind(&self.diabetes_type)
        .bind(self.years_since_diagnosis)
        .bind(&self.on_renal_replacement_therapy)
        .bind(&self.visual_acuity_impairment)
        .bind(&self.self_care_ability)
        .bind(&self.footwear_appropriate)
        .bind(&self.right_neuropathy_status)
        .bind(&self.right_pulses_status)
        .bind(&self.right_deformity)
        .bind(&self.right_callus)
        .bind(&self.right_skin_breakdown)
        .bind(&self.right_active_ulcer)
        .bind(&self.right_ulcer_severity)
        .bind(&self.right_previous_ulcer)
        .bind(&self.right_previous_amputation)
        .bind(&self.right_suspected_charcot)
        .bind(&self.left_neuropathy_status)
        .bind(&self.left_pulses_status)
        .bind(&self.left_deformity)
        .bind(&self.left_callus)
        .bind(&self.left_skin_breakdown)
        .bind(&self.left_active_ulcer)
        .bind(&self.left_ulcer_severity)
        .bind(&self.left_previous_ulcer)
        .bind(&self.left_previous_amputation)
        .bind(&self.left_suspected_charcot)
        .bind(&self.clinical_context)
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
    pub assessed_at: PatchNullable<Date>,
    #[serde(default)]
    pub assessment_setting: PatchValue<String>,
    #[serde(default)]
    pub diabetes_type: PatchValue<String>,
    #[serde(default)]
    pub years_since_diagnosis: PatchNullable<f64>,
    #[serde(default)]
    pub on_renal_replacement_therapy: PatchValue<String>,
    #[serde(default)]
    pub visual_acuity_impairment: PatchValue<String>,
    #[serde(default)]
    pub self_care_ability: PatchValue<String>,
    #[serde(default)]
    pub footwear_appropriate: PatchValue<String>,
    #[serde(default)]
    pub right_neuropathy_status: PatchValue<String>,
    #[serde(default)]
    pub right_pulses_status: PatchValue<String>,
    #[serde(default)]
    pub right_deformity: PatchValue<String>,
    #[serde(default)]
    pub right_callus: PatchValue<String>,
    #[serde(default)]
    pub right_skin_breakdown: PatchValue<String>,
    #[serde(default)]
    pub right_active_ulcer: PatchValue<String>,
    #[serde(default)]
    pub right_ulcer_severity: PatchValue<String>,
    #[serde(default)]
    pub right_previous_ulcer: PatchValue<String>,
    #[serde(default)]
    pub right_previous_amputation: PatchValue<String>,
    #[serde(default)]
    pub right_suspected_charcot: PatchValue<String>,
    #[serde(default)]
    pub left_neuropathy_status: PatchValue<String>,
    #[serde(default)]
    pub left_pulses_status: PatchValue<String>,
    #[serde(default)]
    pub left_deformity: PatchValue<String>,
    #[serde(default)]
    pub left_callus: PatchValue<String>,
    #[serde(default)]
    pub left_skin_breakdown: PatchValue<String>,
    #[serde(default)]
    pub left_active_ulcer: PatchValue<String>,
    #[serde(default)]
    pub left_ulcer_severity: PatchValue<String>,
    #[serde(default)]
    pub left_previous_ulcer: PatchValue<String>,
    #[serde(default)]
    pub left_previous_amputation: PatchValue<String>,
    #[serde(default)]
    pub left_suspected_charcot: PatchValue<String>,
    #[serde(default)]
    pub clinical_context: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            assessment_setting: self.assessment_setting.apply(current.assessment_setting),
            diabetes_type: self.diabetes_type.apply(current.diabetes_type),
            years_since_diagnosis: self.years_since_diagnosis.apply(current.years_since_diagnosis),
            on_renal_replacement_therapy: self.on_renal_replacement_therapy.apply(current.on_renal_replacement_therapy),
            visual_acuity_impairment: self.visual_acuity_impairment.apply(current.visual_acuity_impairment),
            self_care_ability: self.self_care_ability.apply(current.self_care_ability),
            footwear_appropriate: self.footwear_appropriate.apply(current.footwear_appropriate),
            right_neuropathy_status: self.right_neuropathy_status.apply(current.right_neuropathy_status),
            right_pulses_status: self.right_pulses_status.apply(current.right_pulses_status),
            right_deformity: self.right_deformity.apply(current.right_deformity),
            right_callus: self.right_callus.apply(current.right_callus),
            right_skin_breakdown: self.right_skin_breakdown.apply(current.right_skin_breakdown),
            right_active_ulcer: self.right_active_ulcer.apply(current.right_active_ulcer),
            right_ulcer_severity: self.right_ulcer_severity.apply(current.right_ulcer_severity),
            right_previous_ulcer: self.right_previous_ulcer.apply(current.right_previous_ulcer),
            right_previous_amputation: self.right_previous_amputation.apply(current.right_previous_amputation),
            right_suspected_charcot: self.right_suspected_charcot.apply(current.right_suspected_charcot),
            left_neuropathy_status: self.left_neuropathy_status.apply(current.left_neuropathy_status),
            left_pulses_status: self.left_pulses_status.apply(current.left_pulses_status),
            left_deformity: self.left_deformity.apply(current.left_deformity),
            left_callus: self.left_callus.apply(current.left_callus),
            left_skin_breakdown: self.left_skin_breakdown.apply(current.left_skin_breakdown),
            left_active_ulcer: self.left_active_ulcer.apply(current.left_active_ulcer),
            left_ulcer_severity: self.left_ulcer_severity.apply(current.left_ulcer_severity),
            left_previous_ulcer: self.left_previous_ulcer.apply(current.left_previous_ulcer),
            left_previous_amputation: self.left_previous_amputation.apply(current.left_previous_amputation),
            left_suspected_charcot: self.left_suspected_charcot.apply(current.left_suspected_charcot),
            clinical_context: self.clinical_context.apply(current.clinical_context),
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
        .prefix("api/diabetes-podiatry-assessment/diabetes_podiatry_assessments/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
