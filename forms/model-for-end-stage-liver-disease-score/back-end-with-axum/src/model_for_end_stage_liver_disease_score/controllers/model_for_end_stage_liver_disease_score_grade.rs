#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::model_for_end_stage_liver_disease_score_grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub model_for_end_stage_liver_disease_score_id: Uuid,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub bilirubin_mg_dl: Option<f64>,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub creatinine_mg_dl: Option<f64>,
    #[validate(range(min = -99999.99, max = 99999.99))]
    pub creatinine_adjusted: Option<f64>,
    pub dialysis_rule_applied: bool,
    pub meld_score: Option<i32>,
    pub mortality_band: String,
    #[validate(range(min = -999.99, max = 999.99))]
    pub estimated_mortality_percent: Option<f64>,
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
            "INSERT INTO model_for_end_stage_liver_disease_score_grades \
            (model_for_end_stage_liver_disease_score_id, bilirubin_mg_dl, \
            creatinine_mg_dl, creatinine_adjusted, dialysis_rule_applied, meld_score, \
            mortality_band, estimated_mortality_percent, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, \
            FALSE), COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.model_for_end_stage_liver_disease_score_id)
        .bind(self.bilirubin_mg_dl)
        .bind(self.creatinine_mg_dl)
        .bind(self.creatinine_adjusted)
        .bind(self.dialysis_rule_applied)
        .bind(self.meld_score)
        .bind(&self.mortality_band)
        .bind(self.estimated_mortality_percent)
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
            "UPDATE model_for_end_stage_liver_disease_score_grades SET \
            model_for_end_stage_liver_disease_score_id = $2, bilirubin_mg_dl = $3, \
            creatinine_mg_dl = $4, creatinine_adjusted = $5, dialysis_rule_applied = $6, \
            meld_score = $7, mortality_band = $8, estimated_mortality_percent = $9, \
            graded_at = $10, provisional = COALESCE($11, provisional), missing_items = \
            COALESCE($12, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.model_for_end_stage_liver_disease_score_id)
        .bind(self.bilirubin_mg_dl)
        .bind(self.creatinine_mg_dl)
        .bind(self.creatinine_adjusted)
        .bind(self.dialysis_rule_applied)
        .bind(self.meld_score)
        .bind(&self.mortality_band)
        .bind(self.estimated_mortality_percent)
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
    pub model_for_end_stage_liver_disease_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub bilirubin_mg_dl: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine_mg_dl: PatchNullable<f64>,
    #[serde(default)]
    pub creatinine_adjusted: PatchNullable<f64>,
    #[serde(default)]
    pub dialysis_rule_applied: PatchValue<bool>,
    #[serde(default)]
    pub meld_score: PatchNullable<i32>,
    #[serde(default)]
    pub mortality_band: PatchValue<String>,
    #[serde(default)]
    pub estimated_mortality_percent: PatchNullable<f64>,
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
            model_for_end_stage_liver_disease_score_id: self.model_for_end_stage_liver_disease_score_id.apply(current.model_for_end_stage_liver_disease_score_id),
            bilirubin_mg_dl: self.bilirubin_mg_dl.apply(current.bilirubin_mg_dl),
            creatinine_mg_dl: self.creatinine_mg_dl.apply(current.creatinine_mg_dl),
            creatinine_adjusted: self.creatinine_adjusted.apply(current.creatinine_adjusted),
            dialysis_rule_applied: self.dialysis_rule_applied.apply(current.dialysis_rule_applied),
            meld_score: self.meld_score.apply(current.meld_score),
            mortality_band: self.mortality_band.apply(current.mortality_band),
            estimated_mortality_percent: self.estimated_mortality_percent.apply(current.estimated_mortality_percent),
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
        .prefix("api/model-for-end-stage-liver-disease-score/model_for_end_stage_liver_disease_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
