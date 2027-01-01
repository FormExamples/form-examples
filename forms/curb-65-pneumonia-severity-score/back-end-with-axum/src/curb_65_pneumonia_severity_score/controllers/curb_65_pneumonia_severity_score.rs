#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::curb_65_pneumonia_severity_scores::Model;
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
    pub patient_identifier: String,
    pub sex: String,
    pub age_years: Option<i32>,
    pub confusion_present: String,
    pub amt_score: Option<i32>,
    pub urea_measured: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub urea_mmol_l: Option<f64>,
    pub respiratory_rate: Option<i32>,
    pub systolic_bp: Option<i32>,
    pub diastolic_bp: Option<i32>,
    pub oxygen_saturation: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature_c: Option<f64>,
    pub significant_comorbidity: String,
    pub multilobar_changes: String,
    pub clinician_override_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub override_reason: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO curb_65_pneumonia_severity_scores (patient_id, clinician_id, \
            clinician_name, clinician_role, assessed_at, care_setting, patient_identifier, \
            sex, age_years, confusion_present, amt_score, urea_measured, urea_mmol_l, \
            respiratory_rate, systolic_bp, diastolic_bp, oxygen_saturation, temperature_c, \
            significant_comorbidity, multilobar_changes, clinician_override_band, \
            override_reason, clinical_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.patient_identifier)
        .bind(&self.sex)
        .bind(self.age_years)
        .bind(&self.confusion_present)
        .bind(self.amt_score)
        .bind(&self.urea_measured)
        .bind(self.urea_mmol_l)
        .bind(self.respiratory_rate)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.oxygen_saturation)
        .bind(self.temperature_c)
        .bind(&self.significant_comorbidity)
        .bind(&self.multilobar_changes)
        .bind(&self.clinician_override_band)
        .bind(&self.override_reason)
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
            "UPDATE curb_65_pneumonia_severity_scores SET patient_id = $2, clinician_id = \
            $3, clinician_name = $4, clinician_role = $5, assessed_at = $6, care_setting \
            = $7, patient_identifier = $8, sex = $9, age_years = $10, confusion_present \
            = $11, amt_score = $12, urea_measured = $13, urea_mmol_l = $14, \
            respiratory_rate = $15, systolic_bp = $16, diastolic_bp = $17, \
            oxygen_saturation = $18, temperature_c = $19, significant_comorbidity = $20, \
            multilobar_changes = $21, clinician_override_band = $22, override_reason = \
            $23, clinical_note = $24, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($25::timestamptz IS NULL OR updated_at = $25) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.clinician_name)
        .bind(&self.clinician_role)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.patient_identifier)
        .bind(&self.sex)
        .bind(self.age_years)
        .bind(&self.confusion_present)
        .bind(self.amt_score)
        .bind(&self.urea_measured)
        .bind(self.urea_mmol_l)
        .bind(self.respiratory_rate)
        .bind(self.systolic_bp)
        .bind(self.diastolic_bp)
        .bind(self.oxygen_saturation)
        .bind(self.temperature_c)
        .bind(&self.significant_comorbidity)
        .bind(&self.multilobar_changes)
        .bind(&self.clinician_override_band)
        .bind(&self.override_reason)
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
    pub patient_identifier: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub age_years: PatchNullable<i32>,
    #[serde(default)]
    pub confusion_present: PatchValue<String>,
    #[serde(default)]
    pub amt_score: PatchNullable<i32>,
    #[serde(default)]
    pub urea_measured: PatchValue<String>,
    #[serde(default)]
    pub urea_mmol_l: PatchNullable<f64>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub diastolic_bp: PatchNullable<i32>,
    #[serde(default)]
    pub oxygen_saturation: PatchNullable<i32>,
    #[serde(default)]
    pub temperature_c: PatchNullable<f64>,
    #[serde(default)]
    pub significant_comorbidity: PatchValue<String>,
    #[serde(default)]
    pub multilobar_changes: PatchValue<String>,
    #[serde(default)]
    pub clinician_override_band: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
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
            patient_identifier: self.patient_identifier.apply(current.patient_identifier),
            sex: self.sex.apply(current.sex),
            age_years: self.age_years.apply(current.age_years),
            confusion_present: self.confusion_present.apply(current.confusion_present),
            amt_score: self.amt_score.apply(current.amt_score),
            urea_measured: self.urea_measured.apply(current.urea_measured),
            urea_mmol_l: self.urea_mmol_l.apply(current.urea_mmol_l),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            systolic_bp: self.systolic_bp.apply(current.systolic_bp),
            diastolic_bp: self.diastolic_bp.apply(current.diastolic_bp),
            oxygen_saturation: self.oxygen_saturation.apply(current.oxygen_saturation),
            temperature_c: self.temperature_c.apply(current.temperature_c),
            significant_comorbidity: self.significant_comorbidity.apply(current.significant_comorbidity),
            multilobar_changes: self.multilobar_changes.apply(current.multilobar_changes),
            clinician_override_band: self.clinician_override_band.apply(current.clinician_override_band),
            override_reason: self.override_reason.apply(current.override_reason),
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
        .prefix("api/curb-65-pneumonia-severity-score/curb_65_pneumonia_severity_scores/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
