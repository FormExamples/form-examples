#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::parkland_formula_for_burns_grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub parkland_formula_for_burns_id: Uuid,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub total_24h_volume_ml: Option<f64>,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub first_8h_volume_ml: Option<f64>,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub next_16h_volume_ml: Option<f64>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub hours_since_injury: Option<f64>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub remaining_first_8h_hours: Option<f64>,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub first_8h_rate_ml_h: Option<f64>,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub next_16h_rate_ml_h: Option<f64>,
    #[validate(range(min = -999999.99, max = 999999.99))]
    pub urine_output_target_min_ml_h: Option<f64>,
    #[validate(range(min = -999999.99, max = 999999.99))]
    pub urine_output_target_max_ml_h: Option<f64>,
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
            "INSERT INTO parkland_formula_for_burns_grades \
            (parkland_formula_for_burns_id, total_24h_volume_ml, first_8h_volume_ml, \
            next_16h_volume_ml, hours_since_injury, remaining_first_8h_hours, \
            first_8h_rate_ml_h, next_16h_rate_ml_h, urine_output_target_min_ml_h, \
            urine_output_target_max_ml_h, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, FALSE), \
            COALESCE($13, '[]')) RETURNING *",
        )
        .bind(self.parkland_formula_for_burns_id)
        .bind(self.total_24h_volume_ml)
        .bind(self.first_8h_volume_ml)
        .bind(self.next_16h_volume_ml)
        .bind(self.hours_since_injury)
        .bind(self.remaining_first_8h_hours)
        .bind(self.first_8h_rate_ml_h)
        .bind(self.next_16h_rate_ml_h)
        .bind(self.urine_output_target_min_ml_h)
        .bind(self.urine_output_target_max_ml_h)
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
            "UPDATE parkland_formula_for_burns_grades SET parkland_formula_for_burns_id = \
            $2, total_24h_volume_ml = $3, first_8h_volume_ml = $4, next_16h_volume_ml = \
            $5, hours_since_injury = $6, remaining_first_8h_hours = $7, \
            first_8h_rate_ml_h = $8, next_16h_rate_ml_h = $9, \
            urine_output_target_min_ml_h = $10, urine_output_target_max_ml_h = $11, \
            graded_at = $12, provisional = COALESCE($13, provisional), missing_items = \
            COALESCE($14, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.parkland_formula_for_burns_id)
        .bind(self.total_24h_volume_ml)
        .bind(self.first_8h_volume_ml)
        .bind(self.next_16h_volume_ml)
        .bind(self.hours_since_injury)
        .bind(self.remaining_first_8h_hours)
        .bind(self.first_8h_rate_ml_h)
        .bind(self.next_16h_rate_ml_h)
        .bind(self.urine_output_target_min_ml_h)
        .bind(self.urine_output_target_max_ml_h)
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
    pub parkland_formula_for_burns_id: PatchValue<Uuid>,
    #[serde(default)]
    pub total_24h_volume_ml: PatchNullable<f64>,
    #[serde(default)]
    pub first_8h_volume_ml: PatchNullable<f64>,
    #[serde(default)]
    pub next_16h_volume_ml: PatchNullable<f64>,
    #[serde(default)]
    pub hours_since_injury: PatchNullable<f64>,
    #[serde(default)]
    pub remaining_first_8h_hours: PatchNullable<f64>,
    #[serde(default)]
    pub first_8h_rate_ml_h: PatchNullable<f64>,
    #[serde(default)]
    pub next_16h_rate_ml_h: PatchNullable<f64>,
    #[serde(default)]
    pub urine_output_target_min_ml_h: PatchNullable<f64>,
    #[serde(default)]
    pub urine_output_target_max_ml_h: PatchNullable<f64>,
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
            parkland_formula_for_burns_id: self.parkland_formula_for_burns_id.apply(current.parkland_formula_for_burns_id),
            total_24h_volume_ml: self.total_24h_volume_ml.apply(current.total_24h_volume_ml),
            first_8h_volume_ml: self.first_8h_volume_ml.apply(current.first_8h_volume_ml),
            next_16h_volume_ml: self.next_16h_volume_ml.apply(current.next_16h_volume_ml),
            hours_since_injury: self.hours_since_injury.apply(current.hours_since_injury),
            remaining_first_8h_hours: self.remaining_first_8h_hours.apply(current.remaining_first_8h_hours),
            first_8h_rate_ml_h: self.first_8h_rate_ml_h.apply(current.first_8h_rate_ml_h),
            next_16h_rate_ml_h: self.next_16h_rate_ml_h.apply(current.next_16h_rate_ml_h),
            urine_output_target_min_ml_h: self.urine_output_target_min_ml_h.apply(current.urine_output_target_min_ml_h),
            urine_output_target_max_ml_h: self.urine_output_target_max_ml_h.apply(current.urine_output_target_max_ml_h),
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
        .prefix("api/parkland-formula-for-burns/parkland_formula_for_burns_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
