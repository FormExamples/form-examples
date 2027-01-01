#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::fluid_balance_chart_grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub fluid_balance_chart_id: Uuid,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub total_intake_ml: f64,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub total_output_ml: f64,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub net_balance_ml: f64,
    #[validate(range(min = -99999999.99, max = 99999999.99))]
    pub urine_output_ml: f64,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub hours_observed: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_kg: Option<f64>,
    #[validate(range(min = -9999.9999, max = 9999.9999))]
    pub urine_output_ml_kg_h: Option<f64>,
    pub fluid_status: String,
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
            "INSERT INTO fluid_balance_chart_grades (fluid_balance_chart_id, \
            total_intake_ml, total_output_ml, net_balance_ml, urine_output_ml, \
            hours_observed, weight_kg, urine_output_ml_kg_h, fluid_status, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            COALESCE($11, FALSE), COALESCE($12, '[]')) RETURNING *",
        )
        .bind(self.fluid_balance_chart_id)
        .bind(self.total_intake_ml)
        .bind(self.total_output_ml)
        .bind(self.net_balance_ml)
        .bind(self.urine_output_ml)
        .bind(self.hours_observed)
        .bind(self.weight_kg)
        .bind(self.urine_output_ml_kg_h)
        .bind(&self.fluid_status)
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
            "UPDATE fluid_balance_chart_grades SET fluid_balance_chart_id = $2, \
            total_intake_ml = $3, total_output_ml = $4, net_balance_ml = $5, \
            urine_output_ml = $6, hours_observed = $7, weight_kg = $8, \
            urine_output_ml_kg_h = $9, fluid_status = $10, graded_at = $11, provisional \
            = COALESCE($12, provisional), missing_items = COALESCE($13, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) RETURNING *",
        )
        .bind(id)
        .bind(self.fluid_balance_chart_id)
        .bind(self.total_intake_ml)
        .bind(self.total_output_ml)
        .bind(self.net_balance_ml)
        .bind(self.urine_output_ml)
        .bind(self.hours_observed)
        .bind(self.weight_kg)
        .bind(self.urine_output_ml_kg_h)
        .bind(&self.fluid_status)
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
    pub fluid_balance_chart_id: PatchValue<Uuid>,
    #[serde(default)]
    pub total_intake_ml: PatchValue<f64>,
    #[serde(default)]
    pub total_output_ml: PatchValue<f64>,
    #[serde(default)]
    pub net_balance_ml: PatchValue<f64>,
    #[serde(default)]
    pub urine_output_ml: PatchValue<f64>,
    #[serde(default)]
    pub hours_observed: PatchNullable<f64>,
    #[serde(default)]
    pub weight_kg: PatchNullable<f64>,
    #[serde(default)]
    pub urine_output_ml_kg_h: PatchNullable<f64>,
    #[serde(default)]
    pub fluid_status: PatchValue<String>,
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
            fluid_balance_chart_id: self.fluid_balance_chart_id.apply(current.fluid_balance_chart_id),
            total_intake_ml: self.total_intake_ml.apply(current.total_intake_ml),
            total_output_ml: self.total_output_ml.apply(current.total_output_ml),
            net_balance_ml: self.net_balance_ml.apply(current.net_balance_ml),
            urine_output_ml: self.urine_output_ml.apply(current.urine_output_ml),
            hours_observed: self.hours_observed.apply(current.hours_observed),
            weight_kg: self.weight_kg.apply(current.weight_kg),
            urine_output_ml_kg_h: self.urine_output_ml_kg_h.apply(current.urine_output_ml_kg_h),
            fluid_status: self.fluid_status.apply(current.fluid_status),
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
        .prefix("api/fluid-balance-chart/fluid_balance_chart_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
