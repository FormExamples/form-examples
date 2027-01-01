#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::charlson_ccis::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub age_band: String,
    pub mi_or_chf_or_pvd: String,
    pub cva_dementia_copd: String,
    pub diabetes_tier: String,
    pub liver_tier: String,
    pub renal_disease: String,
    pub hemiplegia: String,
    pub malignancy_tier: String,
    pub aids: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO charlson_ccis (status, patient_identifier, assessed_at, care_setting, age_band, mi_or_chf_or_pvd, cva_dementia_copd, diabetes_tier, liver_tier, renal_disease, hemiplegia, malignancy_tier, aids, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.age_band)
        .bind(&self.mi_or_chf_or_pvd)
        .bind(&self.cva_dementia_copd)
        .bind(&self.diabetes_tier)
        .bind(&self.liver_tier)
        .bind(&self.renal_disease)
        .bind(&self.hemiplegia)
        .bind(&self.malignancy_tier)
        .bind(&self.aids)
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
            "UPDATE charlson_ccis SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, age_band = $6, mi_or_chf_or_pvd = $7, cva_dementia_copd = $8, diabetes_tier = $9, liver_tier = $10, renal_disease = $11, hemiplegia = $12, malignancy_tier = $13, aids = $14, clinical_notes = $15, patient_id = $16, clinician_id = $17, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.age_band)
        .bind(&self.mi_or_chf_or_pvd)
        .bind(&self.cva_dementia_copd)
        .bind(&self.diabetes_tier)
        .bind(&self.liver_tier)
        .bind(&self.renal_disease)
        .bind(&self.hemiplegia)
        .bind(&self.malignancy_tier)
        .bind(&self.aids)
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
    pub age_band: PatchValue<String>,
    #[serde(default)]
    pub mi_or_chf_or_pvd: PatchValue<String>,
    #[serde(default)]
    pub cva_dementia_copd: PatchValue<String>,
    #[serde(default)]
    pub diabetes_tier: PatchValue<String>,
    #[serde(default)]
    pub liver_tier: PatchValue<String>,
    #[serde(default)]
    pub renal_disease: PatchValue<String>,
    #[serde(default)]
    pub hemiplegia: PatchValue<String>,
    #[serde(default)]
    pub malignancy_tier: PatchValue<String>,
    #[serde(default)]
    pub aids: PatchValue<String>,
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
            age_band: self.age_band.apply(current.age_band),
            mi_or_chf_or_pvd: self.mi_or_chf_or_pvd.apply(current.mi_or_chf_or_pvd),
            cva_dementia_copd: self.cva_dementia_copd.apply(current.cva_dementia_copd),
            diabetes_tier: self.diabetes_tier.apply(current.diabetes_tier),
            liver_tier: self.liver_tier.apply(current.liver_tier),
            renal_disease: self.renal_disease.apply(current.renal_disease),
            hemiplegia: self.hemiplegia.apply(current.hemiplegia),
            malignancy_tier: self.malignancy_tier.apply(current.malignancy_tier),
            aids: self.aids.apply(current.aids),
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
        .prefix("api/charlson-comorbidity-index/charlson_ccis/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
