#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::paediatric_early_warning_score_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub paediatric_early_warning_score_id: Uuid,
    pub aggregate_score: Option<i32>,
    pub max_parameter_score: Option<i32>,
    pub respiratory_rate_score: Option<i32>,
    pub respiratory_effort_score: Option<i32>,
    pub oxygen_saturation_score: Option<i32>,
    pub supplemental_oxygen_score: Option<i32>,
    pub heart_rate_score: Option<i32>,
    pub capillary_refill_score: Option<i32>,
    pub consciousness_score: Option<i32>,
    pub risk_band: String,
    pub single_parameter_trigger: String,
    pub concern_trigger: String,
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
            "INSERT INTO paediatric_early_warning_score_grades \
            (paediatric_early_warning_score_id, aggregate_score, max_parameter_score, \
            respiratory_rate_score, respiratory_effort_score, oxygen_saturation_score, \
            supplemental_oxygen_score, heart_rate_score, capillary_refill_score, \
            consciousness_score, risk_band, single_parameter_trigger, concern_trigger, \
            monitoring_frequency, graded_at, provisional, missing_items) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, COALESCE($16, \
            FALSE), COALESCE($17, '[]')) RETURNING *",
        )
        .bind(self.paediatric_early_warning_score_id)
        .bind(self.aggregate_score)
        .bind(self.max_parameter_score)
        .bind(self.respiratory_rate_score)
        .bind(self.respiratory_effort_score)
        .bind(self.oxygen_saturation_score)
        .bind(self.supplemental_oxygen_score)
        .bind(self.heart_rate_score)
        .bind(self.capillary_refill_score)
        .bind(self.consciousness_score)
        .bind(&self.risk_band)
        .bind(&self.single_parameter_trigger)
        .bind(&self.concern_trigger)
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
            "UPDATE paediatric_early_warning_score_grades SET \
            paediatric_early_warning_score_id = $2, aggregate_score = $3, \
            max_parameter_score = $4, respiratory_rate_score = $5, \
            respiratory_effort_score = $6, oxygen_saturation_score = $7, \
            supplemental_oxygen_score = $8, heart_rate_score = $9, \
            capillary_refill_score = $10, consciousness_score = $11, risk_band = $12, \
            single_parameter_trigger = $13, concern_trigger = $14, monitoring_frequency \
            = $15, graded_at = $16, provisional = COALESCE($17, provisional), \
            missing_items = COALESCE($18, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(self.paediatric_early_warning_score_id)
        .bind(self.aggregate_score)
        .bind(self.max_parameter_score)
        .bind(self.respiratory_rate_score)
        .bind(self.respiratory_effort_score)
        .bind(self.oxygen_saturation_score)
        .bind(self.supplemental_oxygen_score)
        .bind(self.heart_rate_score)
        .bind(self.capillary_refill_score)
        .bind(self.consciousness_score)
        .bind(&self.risk_band)
        .bind(&self.single_parameter_trigger)
        .bind(&self.concern_trigger)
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
    pub paediatric_early_warning_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub aggregate_score: PatchNullable<i32>,
    #[serde(default)]
    pub max_parameter_score: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate_score: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_effort_score: PatchNullable<i32>,
    #[serde(default)]
    pub oxygen_saturation_score: PatchNullable<i32>,
    #[serde(default)]
    pub supplemental_oxygen_score: PatchNullable<i32>,
    #[serde(default)]
    pub heart_rate_score: PatchNullable<i32>,
    #[serde(default)]
    pub capillary_refill_score: PatchNullable<i32>,
    #[serde(default)]
    pub consciousness_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub single_parameter_trigger: PatchValue<String>,
    #[serde(default)]
    pub concern_trigger: PatchValue<String>,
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
            paediatric_early_warning_score_id: self.paediatric_early_warning_score_id.apply(current.paediatric_early_warning_score_id),
            aggregate_score: self.aggregate_score.apply(current.aggregate_score),
            max_parameter_score: self.max_parameter_score.apply(current.max_parameter_score),
            respiratory_rate_score: self.respiratory_rate_score.apply(current.respiratory_rate_score),
            respiratory_effort_score: self.respiratory_effort_score.apply(current.respiratory_effort_score),
            oxygen_saturation_score: self.oxygen_saturation_score.apply(current.oxygen_saturation_score),
            supplemental_oxygen_score: self.supplemental_oxygen_score.apply(current.supplemental_oxygen_score),
            heart_rate_score: self.heart_rate_score.apply(current.heart_rate_score),
            capillary_refill_score: self.capillary_refill_score.apply(current.capillary_refill_score),
            consciousness_score: self.consciousness_score.apply(current.consciousness_score),
            risk_band: self.risk_band.apply(current.risk_band),
            single_parameter_trigger: self.single_parameter_trigger.apply(current.single_parameter_trigger),
            concern_trigger: self.concern_trigger.apply(current.concern_trigger),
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
        .prefix("api/paediatric-early-warning-score/paediatric_early_warning_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
