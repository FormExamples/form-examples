#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::fena_feurea_calcs::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub serum_sodium_mmol_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub urine_sodium_mmol_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub serum_creatinine_umol_l: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub urine_creatinine_mmol_l: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub serum_urea_mmol_l: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub urine_urea_mmol_l: Option<f64>,
    pub on_diuretics: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO fena_feurea_calcs (status, patient_identifier, assessed_at, care_setting, serum_sodium_mmol_l, urine_sodium_mmol_l, serum_creatinine_umol_l, urine_creatinine_mmol_l, serum_urea_mmol_l, urine_urea_mmol_l, on_diuretics, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.serum_sodium_mmol_l)
        .bind(self.urine_sodium_mmol_l)
        .bind(self.serum_creatinine_umol_l)
        .bind(self.urine_creatinine_mmol_l)
        .bind(self.serum_urea_mmol_l)
        .bind(self.urine_urea_mmol_l)
        .bind(&self.on_diuretics)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE fena_feurea_calcs SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, serum_sodium_mmol_l = $6, urine_sodium_mmol_l = $7, serum_creatinine_umol_l = $8, urine_creatinine_mmol_l = $9, serum_urea_mmol_l = $10, urine_urea_mmol_l = $11, on_diuretics = $12, clinical_notes = $13, patient_id = $14, clinician_id = $15, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.serum_sodium_mmol_l)
        .bind(self.urine_sodium_mmol_l)
        .bind(self.serum_creatinine_umol_l)
        .bind(self.urine_creatinine_mmol_l)
        .bind(self.serum_urea_mmol_l)
        .bind(self.urine_urea_mmol_l)
        .bind(&self.on_diuretics)
        .bind(&self.clinical_notes)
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
    pub status: PatchValue<String>,
    #[serde(default)]
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub assessed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub serum_sodium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub urine_sodium_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub serum_creatinine_umol_l: PatchNullable<f64>,
    #[serde(default)]
    pub urine_creatinine_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub serum_urea_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub urine_urea_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub on_diuretics: PatchValue<String>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
    #[serde(default)]
    pub patient_id: PatchValue<Uuid>,
    #[serde(default)]
    pub clinician_id: PatchNullable<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            status: self.status.apply(current.status),
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            assessed_at: self.assessed_at.apply(current.assessed_at),
            care_setting: self.care_setting.apply(current.care_setting),
            serum_sodium_mmol_l: self.serum_sodium_mmol_l.apply(current.serum_sodium_mmol_l),
            urine_sodium_mmol_l: self.urine_sodium_mmol_l.apply(current.urine_sodium_mmol_l),
            serum_creatinine_umol_l: self.serum_creatinine_umol_l.apply(current.serum_creatinine_umol_l),
            urine_creatinine_mmol_l: self.urine_creatinine_mmol_l.apply(current.urine_creatinine_mmol_l),
            serum_urea_mmol_l: self.serum_urea_mmol_l.apply(current.serum_urea_mmol_l),
            urine_urea_mmol_l: self.urine_urea_mmol_l.apply(current.urine_urea_mmol_l),
            on_diuretics: self.on_diuretics.apply(current.on_diuretics),
            clinical_notes: self.clinical_notes.apply(current.clinical_notes),
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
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
        .prefix("api/fractional-excretion-of-sodium-and-urea-calculator/fena_feurea_calcs/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
