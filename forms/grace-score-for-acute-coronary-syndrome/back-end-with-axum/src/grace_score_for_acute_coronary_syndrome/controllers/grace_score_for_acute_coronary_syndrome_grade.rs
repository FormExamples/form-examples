#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grace_score_for_acute_coronary_syndrome_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub grace_score_for_acute_coronary_syndrome_id: Uuid,
    pub grace_score: Option<i32>,
    pub in_hospital_risk_band: String,
    pub six_month_risk_band: String,
    pub overall_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub invasive_strategy: String,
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
            "INSERT INTO grace_score_for_acute_coronary_syndrome_grades \
            (grace_score_for_acute_coronary_syndrome_id, grace_score, \
            in_hospital_risk_band, six_month_risk_band, overall_band, invasive_strategy, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            COALESCE($8, FALSE), COALESCE($9, '[]')) RETURNING *",
        )
        .bind(self.grace_score_for_acute_coronary_syndrome_id)
        .bind(self.grace_score)
        .bind(&self.in_hospital_risk_band)
        .bind(&self.six_month_risk_band)
        .bind(&self.overall_band)
        .bind(&self.invasive_strategy)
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
            "UPDATE grace_score_for_acute_coronary_syndrome_grades SET \
            grace_score_for_acute_coronary_syndrome_id = $2, grace_score = $3, \
            in_hospital_risk_band = $4, six_month_risk_band = $5, overall_band = $6, \
            invasive_strategy = $7, graded_at = $8, provisional = COALESCE($9, \
            provisional), missing_items = COALESCE($10, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.grace_score_for_acute_coronary_syndrome_id)
        .bind(self.grace_score)
        .bind(&self.in_hospital_risk_band)
        .bind(&self.six_month_risk_band)
        .bind(&self.overall_band)
        .bind(&self.invasive_strategy)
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
    pub grace_score_for_acute_coronary_syndrome_id: PatchValue<Uuid>,
    #[serde(default)]
    pub grace_score: PatchNullable<i32>,
    #[serde(default)]
    pub in_hospital_risk_band: PatchValue<String>,
    #[serde(default)]
    pub six_month_risk_band: PatchValue<String>,
    #[serde(default)]
    pub overall_band: PatchValue<String>,
    #[serde(default)]
    pub invasive_strategy: PatchValue<String>,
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
            grace_score_for_acute_coronary_syndrome_id: self.grace_score_for_acute_coronary_syndrome_id.apply(current.grace_score_for_acute_coronary_syndrome_id),
            grace_score: self.grace_score.apply(current.grace_score),
            in_hospital_risk_band: self.in_hospital_risk_band.apply(current.in_hospital_risk_band),
            six_month_risk_band: self.six_month_risk_band.apply(current.six_month_risk_band),
            overall_band: self.overall_band.apply(current.overall_band),
            invasive_strategy: self.invasive_strategy.apply(current.invasive_strategy),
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
        .prefix("api/grace-score-for-acute-coronary-syndrome/grace_score_for_acute_coronary_syndrome_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
