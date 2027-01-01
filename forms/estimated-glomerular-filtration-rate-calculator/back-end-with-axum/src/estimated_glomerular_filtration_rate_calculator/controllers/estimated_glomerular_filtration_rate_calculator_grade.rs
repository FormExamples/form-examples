#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::estimated_glomerular_filtration_rate_calculator_grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub estimated_glomerular_filtration_rate_calculator_id: Uuid,
    #[validate(range(min = -999.999, max = 999.999))]
    pub serum_creatinine_mg_dl: Option<f64>,
    #[validate(range(min = -99999.9, max = 99999.9))]
    pub egfr_ml_min_1_73m2: Option<f64>,
    pub g_stage: Option<String>,
    pub g_stage_label: String,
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
            "INSERT INTO estimated_glomerular_filtration_rate_calculator_grades \
            (estimated_glomerular_filtration_rate_calculator_id, serum_creatinine_mg_dl, \
            egfr_ml_min_1_73m2, g_stage, g_stage_label, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, FALSE), \
            COALESCE($8, '[]')) RETURNING *",
        )
        .bind(self.estimated_glomerular_filtration_rate_calculator_id)
        .bind(self.serum_creatinine_mg_dl)
        .bind(self.egfr_ml_min_1_73m2)
        .bind(&self.g_stage)
        .bind(&self.g_stage_label)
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
            "UPDATE estimated_glomerular_filtration_rate_calculator_grades SET \
            estimated_glomerular_filtration_rate_calculator_id = $2, \
            serum_creatinine_mg_dl = $3, egfr_ml_min_1_73m2 = $4, g_stage = $5, \
            g_stage_label = $6, graded_at = $7, provisional = COALESCE($8, provisional), \
            missing_items = COALESCE($9, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.estimated_glomerular_filtration_rate_calculator_id)
        .bind(self.serum_creatinine_mg_dl)
        .bind(self.egfr_ml_min_1_73m2)
        .bind(&self.g_stage)
        .bind(&self.g_stage_label)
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
    pub estimated_glomerular_filtration_rate_calculator_id: PatchValue<Uuid>,
    #[serde(default)]
    pub serum_creatinine_mg_dl: PatchNullable<f64>,
    #[serde(default)]
    pub egfr_ml_min_1_73m2: PatchNullable<f64>,
    #[serde(default)]
    pub g_stage: PatchNullable<String>,
    #[serde(default)]
    pub g_stage_label: PatchValue<String>,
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
            estimated_glomerular_filtration_rate_calculator_id: self.estimated_glomerular_filtration_rate_calculator_id.apply(current.estimated_glomerular_filtration_rate_calculator_id),
            serum_creatinine_mg_dl: self.serum_creatinine_mg_dl.apply(current.serum_creatinine_mg_dl),
            egfr_ml_min_1_73m2: self.egfr_ml_min_1_73m2.apply(current.egfr_ml_min_1_73m2),
            g_stage: self.g_stage.apply(current.g_stage),
            g_stage_label: self.g_stage_label.apply(current.g_stage_label),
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
        .prefix("api/estimated-glomerular-filtration-rate-calculator/estimated_glomerular_filtration_rate_calculator_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
