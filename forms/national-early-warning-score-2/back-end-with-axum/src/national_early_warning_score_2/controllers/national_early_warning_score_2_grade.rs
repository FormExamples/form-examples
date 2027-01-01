#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::national_early_warning_score_2_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub national_early_warning_score_2_id: Uuid,
    pub aggregate_score: Option<i32>,
    pub respiratory_rate_score: Option<i32>,
    pub spo2_score: Option<i32>,
    pub oxygen_score: Option<i32>,
    pub blood_pressure_score: Option<i32>,
    pub pulse_score: Option<i32>,
    pub consciousness_score: Option<i32>,
    pub temperature_score: Option<i32>,
    pub any_single_parameter_three: String,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub monitoring_frequency: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommendation: String,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO national_early_warning_score_2_grades \
            (national_early_warning_score_2_id, aggregate_score, respiratory_rate_score, \
            spo2_score, oxygen_score, blood_pressure_score, pulse_score, \
            consciousness_score, temperature_score, any_single_parameter_three, \
            risk_band, monitoring_frequency, recommendation, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, COALESCE($15, FALSE), COALESCE($16, '[]')) RETURNING *",
        )
        .bind(self.national_early_warning_score_2_id)
        .bind(self.aggregate_score)
        .bind(self.respiratory_rate_score)
        .bind(self.spo2_score)
        .bind(self.oxygen_score)
        .bind(self.blood_pressure_score)
        .bind(self.pulse_score)
        .bind(self.consciousness_score)
        .bind(self.temperature_score)
        .bind(&self.any_single_parameter_three)
        .bind(&self.risk_band)
        .bind(&self.monitoring_frequency)
        .bind(&self.recommendation)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE national_early_warning_score_2_grades SET \
            national_early_warning_score_2_id = $2, aggregate_score = $3, \
            respiratory_rate_score = $4, spo2_score = $5, oxygen_score = $6, \
            blood_pressure_score = $7, pulse_score = $8, consciousness_score = $9, \
            temperature_score = $10, any_single_parameter_three = $11, risk_band = $12, \
            monitoring_frequency = $13, recommendation = $14, graded_at = $15, \
            provisional = COALESCE($16, provisional), missing_items = COALESCE($17, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.national_early_warning_score_2_id)
        .bind(self.aggregate_score)
        .bind(self.respiratory_rate_score)
        .bind(self.spo2_score)
        .bind(self.oxygen_score)
        .bind(self.blood_pressure_score)
        .bind(self.pulse_score)
        .bind(self.consciousness_score)
        .bind(self.temperature_score)
        .bind(&self.any_single_parameter_three)
        .bind(&self.risk_band)
        .bind(&self.monitoring_frequency)
        .bind(&self.recommendation)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    pub national_early_warning_score_2_id: PatchValue<Uuid>,
    #[serde(default)]
    pub aggregate_score: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate_score: PatchNullable<i32>,
    #[serde(default)]
    pub spo2_score: PatchNullable<i32>,
    #[serde(default)]
    pub oxygen_score: PatchNullable<i32>,
    #[serde(default)]
    pub blood_pressure_score: PatchNullable<i32>,
    #[serde(default)]
    pub pulse_score: PatchNullable<i32>,
    #[serde(default)]
    pub consciousness_score: PatchNullable<i32>,
    #[serde(default)]
    pub temperature_score: PatchNullable<i32>,
    #[serde(default)]
    pub any_single_parameter_three: PatchValue<String>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub monitoring_frequency: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            national_early_warning_score_2_id: self.national_early_warning_score_2_id.apply(current.national_early_warning_score_2_id),
            aggregate_score: self.aggregate_score.apply(current.aggregate_score),
            respiratory_rate_score: self.respiratory_rate_score.apply(current.respiratory_rate_score),
            spo2_score: self.spo2_score.apply(current.spo2_score),
            oxygen_score: self.oxygen_score.apply(current.oxygen_score),
            blood_pressure_score: self.blood_pressure_score.apply(current.blood_pressure_score),
            pulse_score: self.pulse_score.apply(current.pulse_score),
            consciousness_score: self.consciousness_score.apply(current.consciousness_score),
            temperature_score: self.temperature_score.apply(current.temperature_score),
            any_single_parameter_three: self.any_single_parameter_three.apply(current.any_single_parameter_three),
            risk_band: self.risk_band.apply(current.risk_band),
            monitoring_frequency: self.monitoring_frequency.apply(current.monitoring_frequency),
            recommendation: self.recommendation.apply(current.recommendation),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/national-early-warning-score-2/national_early_warning_score_2_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
