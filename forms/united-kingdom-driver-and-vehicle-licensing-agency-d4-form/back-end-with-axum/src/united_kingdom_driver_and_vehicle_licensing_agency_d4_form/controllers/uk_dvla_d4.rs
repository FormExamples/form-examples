#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::uk_dvla_d4s::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub vision_standard_met: String,
    pub neurological_clear: String,
    pub cardiac_bp_clear: String,
    pub sleep_apnoea_controlled: String,
    pub psychiatric_substance_clear: String,
    pub musculoskeletal_clear: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    #[serde(default)]
    pub diabetes_status: Option<String>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO uk_dvla_d4s (status, patient_identifier, assessed_at, \
            care_setting, vision_standard_met, neurological_clear, cardiac_bp_clear, \
            sleep_apnoea_controlled, psychiatric_substance_clear, musculoskeletal_clear, \
            clinical_notes, patient_id, clinician_id, diabetes_status) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, COALESCE($14, '')) RETURNING \
            *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.vision_standard_met)
        .bind(&self.neurological_clear)
        .bind(&self.cardiac_bp_clear)
        .bind(&self.sleep_apnoea_controlled)
        .bind(&self.psychiatric_substance_clear)
        .bind(&self.musculoskeletal_clear)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.diabetes_status)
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
            "UPDATE uk_dvla_d4s SET status = $2, patient_identifier = $3, assessed_at = \
            $4, care_setting = $5, vision_standard_met = $6, neurological_clear = $7, \
            cardiac_bp_clear = $8, sleep_apnoea_controlled = $9, \
            psychiatric_substance_clear = $10, musculoskeletal_clear = $11, \
            clinical_notes = $12, patient_id = $13, clinician_id = $14, diabetes_status \
            = COALESCE($15, diabetes_status), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(&self.vision_standard_met)
        .bind(&self.neurological_clear)
        .bind(&self.cardiac_bp_clear)
        .bind(&self.sleep_apnoea_controlled)
        .bind(&self.psychiatric_substance_clear)
        .bind(&self.musculoskeletal_clear)
        .bind(&self.clinical_notes)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.diabetes_status)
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
    pub vision_standard_met: PatchValue<String>,
    #[serde(default)]
    pub neurological_clear: PatchValue<String>,
    #[serde(default)]
    pub cardiac_bp_clear: PatchValue<String>,
    #[serde(default)]
    pub sleep_apnoea_controlled: PatchValue<String>,
    #[serde(default)]
    pub psychiatric_substance_clear: PatchValue<String>,
    #[serde(default)]
    pub musculoskeletal_clear: PatchValue<String>,
    #[serde(default)]
    pub diabetes_status: PatchValue<String>,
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
            vision_standard_met: self.vision_standard_met.apply(current.vision_standard_met),
            neurological_clear: self.neurological_clear.apply(current.neurological_clear),
            cardiac_bp_clear: self.cardiac_bp_clear.apply(current.cardiac_bp_clear),
            sleep_apnoea_controlled: self.sleep_apnoea_controlled.apply(current.sleep_apnoea_controlled),
            psychiatric_substance_clear: self.psychiatric_substance_clear.apply(current.psychiatric_substance_clear),
            musculoskeletal_clear: self.musculoskeletal_clear.apply(current.musculoskeletal_clear),
            diabetes_status: Some(self.diabetes_status.apply(current.diabetes_status)),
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
        .prefix("api/united-kingdom-driver-and-vehicle-licensing-agency-d4-form/uk_dvla_d4s/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
