#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::modified_early_warning_scores::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub status: String,
    pub observation_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub ward_or_location: String,
    pub systolic_blood_pressure: Option<i32>,
    pub heart_rate: Option<i32>,
    pub respiratory_rate: Option<i32>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    pub consciousness_avpu: String,
    pub previous_mews_score: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO modified_early_warning_scores (patient_id, clinician_id, status, \
            observation_at, care_setting, ward_or_location, systolic_blood_pressure, \
            heart_rate, respiratory_rate, temperature, consciousness_avpu, \
            previous_mews_score, clinical_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.observation_at)
        .bind(&self.care_setting)
        .bind(&self.ward_or_location)
        .bind(self.systolic_blood_pressure)
        .bind(self.heart_rate)
        .bind(self.respiratory_rate)
        .bind(self.temperature)
        .bind(&self.consciousness_avpu)
        .bind(self.previous_mews_score)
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
            "UPDATE modified_early_warning_scores SET patient_id = $2, clinician_id = $3, \
            status = $4, observation_at = $5, care_setting = $6, ward_or_location = $7, \
            systolic_blood_pressure = $8, heart_rate = $9, respiratory_rate = $10, \
            temperature = $11, consciousness_avpu = $12, previous_mews_score = $13, \
            clinical_notes = $14, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.observation_at)
        .bind(&self.care_setting)
        .bind(&self.ward_or_location)
        .bind(self.systolic_blood_pressure)
        .bind(self.heart_rate)
        .bind(self.respiratory_rate)
        .bind(self.temperature)
        .bind(&self.consciousness_avpu)
        .bind(self.previous_mews_score)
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
    pub observation_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub care_setting: PatchValue<String>,
    #[serde(default)]
    pub ward_or_location: PatchValue<String>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rate: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub consciousness_avpu: PatchValue<String>,
    #[serde(default)]
    pub previous_mews_score: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            patient_id: self.patient_id.apply(current.patient_id),
            clinician_id: self.clinician_id.apply(current.clinician_id),
            status: self.status.apply(current.status),
            observation_at: self.observation_at.apply(current.observation_at),
            care_setting: self.care_setting.apply(current.care_setting),
            ward_or_location: self.ward_or_location.apply(current.ward_or_location),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            temperature: self.temperature.apply(current.temperature),
            consciousness_avpu: self.consciousness_avpu.apply(current.consciousness_avpu),
            previous_mews_score: self.previous_mews_score.apply(current.previous_mews_score),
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
        .prefix("api/modified-early-warning-score/modified_early_warning_scores/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
