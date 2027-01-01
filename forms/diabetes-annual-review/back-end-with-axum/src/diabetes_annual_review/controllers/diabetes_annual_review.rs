#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::diabetes_annual_reviews::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub hba1c_band: String,
    pub severe_hypoglycaemia: String,
    pub bp_controlled: String,
    pub albuminuria_present: String,
    pub foot_risk_status: String,
    pub retinal_screening_current: String,
    pub lipids_and_statin_reviewed: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO diabetes_annual_reviews (status, patient_identifier, assessed_at, care_setting, hba1c_band, severe_hypoglycaemia, bp_controlled, albuminuria_present, foot_risk_status, retinal_screening_current, lipids_and_statin_reviewed, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.hba1c_band)
        .bind(&self.severe_hypoglycaemia)
        .bind(&self.bp_controlled)
        .bind(&self.albuminuria_present)
        .bind(&self.foot_risk_status)
        .bind(&self.retinal_screening_current)
        .bind(&self.lipids_and_statin_reviewed)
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
            "UPDATE diabetes_annual_reviews SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, hba1c_band = $6, severe_hypoglycaemia = $7, bp_controlled = $8, albuminuria_present = $9, foot_risk_status = $10, retinal_screening_current = $11, lipids_and_statin_reviewed = $12, clinical_notes = $13, patient_id = $14, clinician_id = $15, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.hba1c_band)
        .bind(&self.severe_hypoglycaemia)
        .bind(&self.bp_controlled)
        .bind(&self.albuminuria_present)
        .bind(&self.foot_risk_status)
        .bind(&self.retinal_screening_current)
        .bind(&self.lipids_and_statin_reviewed)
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
    pub hba1c_band: PatchValue<String>,
    #[serde(default)]
    pub severe_hypoglycaemia: PatchValue<String>,
    #[serde(default)]
    pub bp_controlled: PatchValue<String>,
    #[serde(default)]
    pub albuminuria_present: PatchValue<String>,
    #[serde(default)]
    pub foot_risk_status: PatchValue<String>,
    #[serde(default)]
    pub retinal_screening_current: PatchValue<String>,
    #[serde(default)]
    pub lipids_and_statin_reviewed: PatchValue<String>,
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
            hba1c_band: self.hba1c_band.apply(current.hba1c_band),
            severe_hypoglycaemia: self.severe_hypoglycaemia.apply(current.severe_hypoglycaemia),
            bp_controlled: self.bp_controlled.apply(current.bp_controlled),
            albuminuria_present: self.albuminuria_present.apply(current.albuminuria_present),
            foot_risk_status: self.foot_risk_status.apply(current.foot_risk_status),
            retinal_screening_current: self.retinal_screening_current.apply(current.retinal_screening_current),
            lipids_and_statin_reviewed: self.lipids_and_statin_reviewed.apply(current.lipids_and_statin_reviewed),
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
        .prefix("api/diabetes-annual-review/diabetes_annual_reviews/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
