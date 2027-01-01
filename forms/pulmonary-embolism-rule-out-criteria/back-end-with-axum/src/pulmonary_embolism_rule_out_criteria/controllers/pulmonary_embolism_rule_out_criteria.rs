#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pulmonary_embolism_rule_out_criteria::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    #[validate(length(max = TEXT_MAX))]
    pub presenting_complaint: String,
    #[validate(range(min = -999.0, max = 999.0))]
    pub age: Option<f64>,
    #[validate(range(min = -999.0, max = 999.0))]
    pub heart_rate: Option<f64>,
    #[validate(range(min = -999.0, max = 999.0))]
    pub oxygen_saturation: Option<f64>,
    pub pretest_probability: String,
    pub age_under_50: String,
    pub heart_rate_under_100: String,
    pub spo2_at_least_95: String,
    pub no_unilateral_leg_swelling: String,
    pub no_haemoptysis: String,
    pub no_recent_surgery_trauma: String,
    pub no_prior_dvt_pe: String,
    pub no_oestrogen_use: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pulmonary_embolism_rule_out_criteria (patient_id, clinician_id, \
            status, patient_identifier, assessed_at, care_setting, presenting_complaint, age, \
            heart_rate, oxygen_saturation, pretest_probability, age_under_50, \
            heart_rate_under_100, spo2_at_least_95, no_unilateral_leg_swelling, \
            no_haemoptysis, no_recent_surgery_trauma, no_prior_dvt_pe, no_oestrogen_use, \
            clinical_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, \
            $14, $15, $16, $17, $18, $19, $20) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.presenting_complaint)
        .bind(self.age)
        .bind(self.heart_rate)
        .bind(self.oxygen_saturation)
        .bind(&self.pretest_probability)
        .bind(&self.age_under_50)
        .bind(&self.heart_rate_under_100)
        .bind(&self.spo2_at_least_95)
        .bind(&self.no_unilateral_leg_swelling)
        .bind(&self.no_haemoptysis)
        .bind(&self.no_recent_surgery_trauma)
        .bind(&self.no_prior_dvt_pe)
        .bind(&self.no_oestrogen_use)
        .bind(&self.clinical_notes)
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
            "UPDATE pulmonary_embolism_rule_out_criteria SET patient_id = $2, \
            clinician_id = $3, status = $4, patient_identifier = $5, assessed_at = $6, \
            care_setting = $7, presenting_complaint = $8, age = $9, heart_rate = $10, \
            oxygen_saturation = $11, pretest_probability = $12, age_under_50 = $13, \
            heart_rate_under_100 = $14, spo2_at_least_95 = $15, \
            no_unilateral_leg_swelling = $16, no_haemoptysis = $17, \
            no_recent_surgery_trauma = $18, no_prior_dvt_pe = $19, no_oestrogen_use = \
            $20, clinical_notes = $21, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($22::timestamptz IS NULL OR updated_at = $22) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.presenting_complaint)
        .bind(self.age)
        .bind(self.heart_rate)
        .bind(self.oxygen_saturation)
        .bind(&self.pretest_probability)
        .bind(&self.age_under_50)
        .bind(&self.heart_rate_under_100)
        .bind(&self.spo2_at_least_95)
        .bind(&self.no_unilateral_leg_swelling)
        .bind(&self.no_haemoptysis)
        .bind(&self.no_recent_surgery_trauma)
        .bind(&self.no_prior_dvt_pe)
        .bind(&self.no_oestrogen_use)
        .bind(&self.clinical_notes)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub presenting_complaint: PatchValue<String>,
    #[serde(default)]
    pub age: PatchNullable<f64>,
    #[serde(default)]
    pub heart_rate: PatchNullable<f64>,
    #[serde(default)]
    pub oxygen_saturation: PatchNullable<f64>,
    #[serde(default)]
    pub pretest_probability: PatchValue<String>,
    #[serde(default)]
    pub age_under_50: PatchValue<String>,
    #[serde(default)]
    pub heart_rate_under_100: PatchValue<String>,
    #[serde(default)]
    pub spo2_at_least_95: PatchValue<String>,
    #[serde(default)]
    pub no_unilateral_leg_swelling: PatchValue<String>,
    #[serde(default)]
    pub no_haemoptysis: PatchValue<String>,
    #[serde(default)]
    pub no_recent_surgery_trauma: PatchValue<String>,
    #[serde(default)]
    pub no_prior_dvt_pe: PatchValue<String>,
    #[serde(default)]
    pub no_oestrogen_use: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            presenting_complaint: self.presenting_complaint.apply(current.presenting_complaint),
            age: self.age.apply(current.age),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            oxygen_saturation: self.oxygen_saturation.apply(current.oxygen_saturation),
            pretest_probability: self.pretest_probability.apply(current.pretest_probability),
            age_under_50: self.age_under_50.apply(current.age_under_50),
            heart_rate_under_100: self.heart_rate_under_100.apply(current.heart_rate_under_100),
            spo2_at_least_95: self.spo2_at_least_95.apply(current.spo2_at_least_95),
            no_unilateral_leg_swelling: self.no_unilateral_leg_swelling.apply(current.no_unilateral_leg_swelling),
            no_haemoptysis: self.no_haemoptysis.apply(current.no_haemoptysis),
            no_recent_surgery_trauma: self.no_recent_surgery_trauma.apply(current.no_recent_surgery_trauma),
            no_prior_dvt_pe: self.no_prior_dvt_pe.apply(current.no_prior_dvt_pe),
            no_oestrogen_use: self.no_oestrogen_use.apply(current.no_oestrogen_use),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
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
        .prefix("api/pulmonary-embolism-rule-out-criteria/pulmonary_embolism_rule_out_criteria/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
