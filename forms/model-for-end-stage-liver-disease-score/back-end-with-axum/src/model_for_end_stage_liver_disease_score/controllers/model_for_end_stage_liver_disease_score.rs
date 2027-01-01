#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::model_for_end_stage_liver_disease_scores::Model;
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
    pub meld_variant: String,
    pub patient_identifier: String,
    pub age_band: String,
    pub sex: String,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub bilirubin: Option<f64>,
    pub bilirubin_unit: String,
    #[validate(range(min = -99.99, max = 99.99))]
    pub inr: Option<f64>,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub creatinine: Option<f64>,
    pub creatinine_unit: String,
    pub dialysis_sessions_past_week: Option<i32>,
    pub cvvhd_24h: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub sodium: Option<f64>,
    #[validate(range(min = -99.99, max = 99.99))]
    pub albumin: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO model_for_end_stage_liver_disease_scores (patient_id, \
            clinician_id, clinician_name, clinician_role, assessed_at, care_setting, \
            meld_variant, patient_identifier, age_band, sex, bilirubin, bilirubin_unit, \
            inr, creatinine, creatinine_unit, dialysis_sessions_past_week, cvvhd_24h, \
            sodium, albumin, clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.meld_variant)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.bilirubin)
        .bind(&self.bilirubin_unit)
        .bind(self.inr)
        .bind(self.creatinine)
        .bind(&self.creatinine_unit)
        .bind(self.dialysis_sessions_past_week)
        .bind(&self.cvvhd_24h)
        .bind(self.sodium)
        .bind(self.albumin)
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
            "UPDATE model_for_end_stage_liver_disease_scores SET patient_id = $2, \
            clinician_id = $3, clinician_name = $4, clinician_role = $5, assessed_at = \
            $6, care_setting = $7, meld_variant = $8, patient_identifier = $9, age_band \
            = $10, sex = $11, bilirubin = $12, bilirubin_unit = $13, inr = $14, \
            creatinine = $15, creatinine_unit = $16, dialysis_sessions_past_week = $17, \
            cvvhd_24h = $18, sodium = $19, albumin = $20, clinical_note = $21, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($22::timestamptz IS NULL OR updated_at = $22) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.meld_variant)
        .bind(&self.patient_identifier)
        .bind(&self.age_band)
        .bind(&self.sex)
        .bind(self.bilirubin)
        .bind(&self.bilirubin_unit)
        .bind(self.inr)
        .bind(self.creatinine)
        .bind(&self.creatinine_unit)
        .bind(self.dialysis_sessions_past_week)
        .bind(&self.cvvhd_24h)
        .bind(self.sodium)
        .bind(self.albumin)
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
    pub meld_variant: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub bilirubin: PatchNullable<f64>,
    #[serde(default)]
    pub bilirubin_unit: PatchValue<String>,
    #[serde(default)]
    pub inr: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine_unit: PatchValue<String>,
    #[serde(default)]
    pub dialysis_sessions_past_week: PatchNullable<i32>,
    #[serde(default)]
    pub cvvhd_24h: PatchValue<String>,
    #[serde(default)]
    pub sodium: PatchNullable<f64>,
    #[serde(default)]
    pub albumin: PatchNullable<f64>,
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
            meld_variant: self.meld_variant.apply(current.meld_variant),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            age_band: self.age_band.apply(current.age_band),
            sex: self.sex.apply(current.sex),
            bilirubin: self.bilirubin.apply(current.bilirubin),
            bilirubin_unit: self.bilirubin_unit.apply(current.bilirubin_unit),
            inr: self.inr.apply(current.inr),
            creatinine: self.creatinine.apply(current.creatinine),
            creatinine_unit: self.creatinine_unit.apply(current.creatinine_unit),
            dialysis_sessions_past_week: self.dialysis_sessions_past_week.apply(current.dialysis_sessions_past_week),
            cvvhd_24h: self.cvvhd_24h.apply(current.cvvhd_24h),
            sodium: self.sodium.apply(current.sodium),
            albumin: self.albumin.apply(current.albumin),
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
        .prefix("api/model-for-end-stage-liver-disease-score/model_for_end_stage_liver_disease_scores/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
