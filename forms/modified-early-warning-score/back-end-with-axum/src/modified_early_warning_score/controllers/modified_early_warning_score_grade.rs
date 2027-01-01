#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::modified_early_warning_score_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub modified_early_warning_score_id: Uuid,
    pub aggregate_score: Option<i32>,
    pub systolic_blood_pressure_score: Option<i32>,
    pub heart_rate_score: Option<i32>,
    pub respiratory_rate_score: Option<i32>,
    pub temperature_score: Option<i32>,
    pub avpu_score: Option<i32>,
    pub single_parameter_trigger: String,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub monitoring_frequency: String,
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
            "INSERT INTO modified_early_warning_score_grades \
            (modified_early_warning_score_id, aggregate_score, \
            systolic_blood_pressure_score, heart_rate_score, respiratory_rate_score, \
            temperature_score, avpu_score, single_parameter_trigger, risk_band, \
            monitoring_frequency, graded_at, provisional, missing_items) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, FALSE), COALESCE($13, \
            '[]')) RETURNING *",
        )
        .bind(self.modified_early_warning_score_id)
        .bind(self.aggregate_score)
        .bind(self.systolic_blood_pressure_score)
        .bind(self.heart_rate_score)
        .bind(self.respiratory_rate_score)
        .bind(self.temperature_score)
        .bind(self.avpu_score)
        .bind(&self.single_parameter_trigger)
        .bind(&self.risk_band)
        .bind(&self.monitoring_frequency)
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
            "UPDATE modified_early_warning_score_grades SET \
            modified_early_warning_score_id = $2, aggregate_score = $3, \
            systolic_blood_pressure_score = $4, heart_rate_score = $5, \
            respiratory_rate_score = $6, temperature_score = $7, avpu_score = $8, \
            single_parameter_trigger = $9, risk_band = $10, monitoring_frequency = $11, \
            graded_at = $12, provisional = COALESCE($13, provisional), missing_items = \
            COALESCE($14, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.modified_early_warning_score_id)
        .bind(self.aggregate_score)
        .bind(self.systolic_blood_pressure_score)
        .bind(self.heart_rate_score)
        .bind(self.respiratory_rate_score)
        .bind(self.temperature_score)
        .bind(self.avpu_score)
        .bind(&self.single_parameter_trigger)
        .bind(&self.risk_band)
        .bind(&self.monitoring_frequency)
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
    pub modified_early_warning_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub aggregate_score: PatchNullable<i32>,
    #[serde(default)]
    pub systolic_blood_pressure_score: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rate_score: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate_score: PatchNullable<i32>,
    #[serde(default)]
    pub temperature_score: PatchNullable<i32>,
    #[serde(default)]
    pub avpu_score: PatchNullable<i32>,
    #[serde(default)]
    pub single_parameter_trigger: PatchValue<String>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub monitoring_frequency: PatchValue<String>,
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
            modified_early_warning_score_id: self.modified_early_warning_score_id.apply(current.modified_early_warning_score_id),
            aggregate_score: self.aggregate_score.apply(current.aggregate_score),
            systolic_blood_pressure_score: self.systolic_blood_pressure_score.apply(current.systolic_blood_pressure_score),
            heart_rate_score: self.heart_rate_score.apply(current.heart_rate_score),
            respiratory_rate_score: self.respiratory_rate_score.apply(current.respiratory_rate_score),
            temperature_score: self.temperature_score.apply(current.temperature_score),
            avpu_score: self.avpu_score.apply(current.avpu_score),
            single_parameter_trigger: self.single_parameter_trigger.apply(current.single_parameter_trigger),
            risk_band: self.risk_band.apply(current.risk_band),
            monitoring_frequency: self.monitoring_frequency.apply(current.monitoring_frequency),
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
        .prefix("api/modified-early-warning-score/modified_early_warning_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
