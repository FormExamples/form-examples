#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::anaesthetic_record_timed_observations::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub anaesthetic_record_id: Uuid,
    pub observed_at: Option<DateTimeWithTimeZone>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub systolic_blood_pressure: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub diastolic_blood_pressure: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub heart_rate: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub spo2: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub end_tidal_co2: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub temperature: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub agent_percent: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub fresh_gas_flow_l: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO anaesthetic_record_timed_observations (anaesthetic_record_id, \
            observed_at, systolic_blood_pressure, diastolic_blood_pressure, heart_rate, \
            spo2, end_tidal_co2, temperature, agent_percent, fresh_gas_flow_l) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *",
        )
        .bind(self.anaesthetic_record_id)
        .bind(self.observed_at)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.heart_rate)
        .bind(self.spo2)
        .bind(self.end_tidal_co2)
        .bind(self.temperature)
        .bind(self.agent_percent)
        .bind(self.fresh_gas_flow_l)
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
            "UPDATE anaesthetic_record_timed_observations SET anaesthetic_record_id = $2, \
            observed_at = $3, systolic_blood_pressure = $4, diastolic_blood_pressure = \
            $5, heart_rate = $6, spo2 = $7, end_tidal_co2 = $8, temperature = $9, \
            agent_percent = $10, fresh_gas_flow_l = $11, updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.anaesthetic_record_id)
        .bind(self.observed_at)
        .bind(self.systolic_blood_pressure)
        .bind(self.diastolic_blood_pressure)
        .bind(self.heart_rate)
        .bind(self.spo2)
        .bind(self.end_tidal_co2)
        .bind(self.temperature)
        .bind(self.agent_percent)
        .bind(self.fresh_gas_flow_l)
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
    pub anaesthetic_record_id: PatchValue<Uuid>,
    #[serde(default)]
    pub observed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub systolic_blood_pressure: PatchNullable<f64>,
    #[serde(default)]
    pub diastolic_blood_pressure: PatchNullable<f64>,
    #[serde(default)]
    pub heart_rate: PatchNullable<f64>,
    #[serde(default)]
    pub spo2: PatchNullable<f64>,
    #[serde(default)]
    pub end_tidal_co2: PatchNullable<f64>,
    #[serde(default)]
    pub temperature: PatchNullable<f64>,
    #[serde(default)]
    pub agent_percent: PatchNullable<f64>,
    #[serde(default)]
    pub fresh_gas_flow_l: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            anaesthetic_record_id: self.anaesthetic_record_id.apply(current.anaesthetic_record_id),
            observed_at: self.observed_at.apply(current.observed_at),
            systolic_blood_pressure: self.systolic_blood_pressure.apply(current.systolic_blood_pressure),
            diastolic_blood_pressure: self.diastolic_blood_pressure.apply(current.diastolic_blood_pressure),
            heart_rate: self.heart_rate.apply(current.heart_rate),
            spo2: self.spo2.apply(current.spo2),
            end_tidal_co2: self.end_tidal_co2.apply(current.end_tidal_co2),
            temperature: self.temperature.apply(current.temperature),
            agent_percent: self.agent_percent.apply(current.agent_percent),
            fresh_gas_flow_l: self.fresh_gas_flow_l.apply(current.fresh_gas_flow_l),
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
        .prefix("api/anaesthetic-record/anaesthetic_record_timed_observations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
