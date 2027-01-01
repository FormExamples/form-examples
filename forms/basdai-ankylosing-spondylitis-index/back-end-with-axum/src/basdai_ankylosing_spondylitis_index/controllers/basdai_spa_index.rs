#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::basdai_spa_indices::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub status: String,
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub q1_fatigue: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub q2_spinal_pain: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub q3_peripheral_pain: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub q4_enthesitis: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub q5_stiffness_severity: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub q6_stiffness_duration: Option<f64>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO basdai_spa_indices (status, patient_identifier, assessed_at, care_setting, q1_fatigue, q2_spinal_pain, q3_peripheral_pain, q4_enthesitis, q5_stiffness_severity, q6_stiffness_duration, clinical_notes, patient_id, clinician_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.q1_fatigue)
        .bind(self.q2_spinal_pain)
        .bind(self.q3_peripheral_pain)
        .bind(self.q4_enthesitis)
        .bind(self.q5_stiffness_severity)
        .bind(self.q6_stiffness_duration)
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
            "UPDATE basdai_spa_indices SET status = $2, patient_identifier = $3, assessed_at = $4, care_setting = $5, q1_fatigue = $6, q2_spinal_pain = $7, q3_peripheral_pain = $8, q4_enthesitis = $9, q5_stiffness_severity = $10, q6_stiffness_duration = $11, clinical_notes = $12, patient_id = $13, clinician_id = $14, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(&self.status)
        .bind(&self.patient_identifier)
        .bind(self.assessed_at)
        .bind(&self.care_setting)
        .bind(self.q1_fatigue)
        .bind(self.q2_spinal_pain)
        .bind(self.q3_peripheral_pain)
        .bind(self.q4_enthesitis)
        .bind(self.q5_stiffness_severity)
        .bind(self.q6_stiffness_duration)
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
    pub q1_fatigue: PatchNullable<f64>,
    #[serde(default)]
    pub q2_spinal_pain: PatchNullable<f64>,
    #[serde(default)]
    pub q3_peripheral_pain: PatchNullable<f64>,
    #[serde(default)]
    pub q4_enthesitis: PatchNullable<f64>,
    #[serde(default)]
    pub q5_stiffness_severity: PatchNullable<f64>,
    #[serde(default)]
    pub q6_stiffness_duration: PatchNullable<f64>,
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
            q1_fatigue: self.q1_fatigue.apply(current.q1_fatigue),
            q2_spinal_pain: self.q2_spinal_pain.apply(current.q2_spinal_pain),
            q3_peripheral_pain: self.q3_peripheral_pain.apply(current.q3_peripheral_pain),
            q4_enthesitis: self.q4_enthesitis.apply(current.q4_enthesitis),
            q5_stiffness_severity: self.q5_stiffness_severity.apply(current.q5_stiffness_severity),
            q6_stiffness_duration: self.q6_stiffness_duration.apply(current.q6_stiffness_duration),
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
        .prefix("api/basdai-ankylosing-spondylitis-index/basdai_spa_indices/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
