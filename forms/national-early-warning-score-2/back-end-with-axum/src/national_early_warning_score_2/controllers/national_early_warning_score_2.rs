#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::national_early_warning_score_2s::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
    pub status: String,
    pub observation_at: Option<DateTimeWithTimeZone>,
    pub ward_or_location: String,
    pub spo2_scale: String,
    pub spo2_scale2_endorsed: String,
    pub respiratory_rate: Option<i32>,
    pub spo2: Option<i32>,
    pub on_oxygen: String,
    pub oxygen_device: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub oxygen_flow_rate_l_min: Option<f64>,
    pub inspired_oxygen_fraction_percent: Option<i32>,
    pub systolic_blood_pressure: Option<i32>,
    pub pulse: Option<i32>,
    pub consciousness_acvpu: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    pub is_under_16: String,
    pub is_pregnant: String,
    pub has_spinal_cord_injury: String,
    #[validate(length(max = TEXT_MAX))]
    pub clinical_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO national_early_warning_score_2s (patient_id, clinician_id, status, \
            observation_at, ward_or_location, spo2_scale, spo2_scale2_endorsed, \
            respiratory_rate, spo2, on_oxygen, oxygen_device, oxygen_flow_rate_l_min, \
            inspired_oxygen_fraction_percent, systolic_blood_pressure, pulse, \
            consciousness_acvpu, temperature, is_under_16, is_pregnant, \
            has_spinal_cord_injury, clinical_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21) RETURNING *",
        )
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.observation_at)
        .bind(&self.ward_or_location)
        .bind(&self.spo2_scale)
        .bind(&self.spo2_scale2_endorsed)
        .bind(self.respiratory_rate)
        .bind(self.spo2)
        .bind(&self.on_oxygen)
        .bind(&self.oxygen_device)
        .bind(self.oxygen_flow_rate_l_min)
        .bind(self.inspired_oxygen_fraction_percent)
        .bind(self.systolic_blood_pressure)
        .bind(self.pulse)
        .bind(&self.consciousness_acvpu)
        .bind(self.temperature)
        .bind(&self.is_under_16)
        .bind(&self.is_pregnant)
        .bind(&self.has_spinal_cord_injury)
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
            "UPDATE national_early_warning_score_2s SET patient_id = $2, clinician_id = \
            $3, status = $4, observation_at = $5, ward_or_location = $6, spo2_scale = \
            $7, spo2_scale2_endorsed = $8, respiratory_rate = $9, spo2 = $10, on_oxygen \
            = $11, oxygen_device = $12, oxygen_flow_rate_l_min = $13, \
            inspired_oxygen_fraction_percent = $14, systolic_blood_pressure = $15, pulse \
            = $16, consciousness_acvpu = $17, temperature = $18, is_under_16 = $19, \
            is_pregnant = $20, has_spinal_cord_injury = $21, clinical_notes = $22, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($23::timestamptz IS NULL OR updated_at = $23) RETURNING *",
        )
        .bind(id)
        .bind(self.patient_id)
        .bind(self.clinician_id)
        .bind(&self.status)
        .bind(self.observation_at)
        .bind(&self.ward_or_location)
        .bind(&self.spo2_scale)
        .bind(&self.spo2_scale2_endorsed)
        .bind(self.respiratory_rate)
        .bind(self.spo2)
        .bind(&self.on_oxygen)
        .bind(&self.oxygen_device)
        .bind(self.oxygen_flow_rate_l_min)
        .bind(self.inspired_oxygen_fraction_percent)
        .bind(self.systolic_blood_pressure)
        .bind(self.pulse)
        .bind(&self.consciousness_acvpu)
        .bind(self.temperature)
        .bind(&self.is_under_16)
        .bind(&self.is_pregnant)
        .bind(&self.has_spinal_cord_injury)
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
    pub ward_or_location: PatchValue<String>,
    #[serde(default)]
    pub spo2_scale: PatchValue<String>,
    #[serde(default)]
    pub spo2_scale2_endorsed: PatchValue<String>,
    #[serde(default)]
    pub respiratory_rate: PatchNullable<i32>,
    #[serde(default)]
    pub spo2: PatchNullable<i32>,
    #[serde(default)]
    pub on_oxygen: PatchValue<String>,
    #[serde(default)]
    pub oxygen_device: PatchValue<String>,
    #[serde(default)]
    pub oxygen_flow_rate_l_min: PatchNullable<f64>,
    #[serde(default)]
    pub inspired_oxygen_fraction_percent: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<i32>,
    #[serde(default)]
    pub pulse: PatchNullable<i32>,
    #[serde(default)]
    pub consciousness_acvpu: PatchValue<String>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub is_under_16: PatchValue<String>,
    #[serde(default)]
    pub is_pregnant: PatchValue<String>,
    #[serde(default)]
    pub has_spinal_cord_injury: PatchValue<String>,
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
            ward_or_location: self.ward_or_location.apply(current.ward_or_location),
            spo2_scale: self.spo2_scale.apply(current.spo2_scale),
            spo2_scale2_endorsed: self.spo2_scale2_endorsed.apply(current.spo2_scale2_endorsed),
            respiratory_rate: self.respiratory_rate.apply(current.respiratory_rate),
            spo2: self.spo2.apply(current.spo2),
            on_oxygen: self.on_oxygen.apply(current.on_oxygen),
            oxygen_device: self.oxygen_device.apply(current.oxygen_device),
            oxygen_flow_rate_l_min: self.oxygen_flow_rate_l_min.apply(current.oxygen_flow_rate_l_min),
            inspired_oxygen_fraction_percent: self.inspired_oxygen_fraction_percent.apply(current.inspired_oxygen_fraction_percent),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            pulse: self.pulse.apply(current.pulse),
            consciousness_acvpu: self.consciousness_acvpu.apply(current.consciousness_acvpu),
            temperature: self.temperature.apply(current.temperature),
            is_under_16: self.is_under_16.apply(current.is_under_16),
            is_pregnant: self.is_pregnant.apply(current.is_pregnant),
            has_spinal_cord_injury: self.has_spinal_cord_injury.apply(current.has_spinal_cord_injury),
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
        .prefix("api/national-early-warning-score-2/national_early_warning_score_2s/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
