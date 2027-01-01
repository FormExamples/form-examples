#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::has_bled_score_for_major_bleeding_risk_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub has_bled_score_for_major_bleeding_risk_id: Uuid,
    pub hypertension_points: Option<i32>,
    pub renal_points: Option<i32>,
    pub liver_points: Option<i32>,
    pub stroke_points: Option<i32>,
    pub bleeding_points: Option<i32>,
    pub labile_inr_points: Option<i32>,
    pub elderly_points: Option<i32>,
    pub drugs_points: Option<i32>,
    pub alcohol_points: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub modifiable_factors: String,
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
            "INSERT INTO has_bled_score_for_major_bleeding_risk_grades \
            (has_bled_score_for_major_bleeding_risk_id, hypertension_points, \
            renal_points, liver_points, stroke_points, bleeding_points, \
            labile_inr_points, elderly_points, drugs_points, alcohol_points, \
            total_score, risk_band, modifiable_factors, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, $14, COALESCE($15, FALSE), COALESCE($16, '[]')) RETURNING *",
        )
        .bind(self.has_bled_score_for_major_bleeding_risk_id)
        .bind(self.hypertension_points)
        .bind(self.renal_points)
        .bind(self.liver_points)
        .bind(self.stroke_points)
        .bind(self.bleeding_points)
        .bind(self.labile_inr_points)
        .bind(self.elderly_points)
        .bind(self.drugs_points)
        .bind(self.alcohol_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.modifiable_factors)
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
            "UPDATE has_bled_score_for_major_bleeding_risk_grades SET \
            has_bled_score_for_major_bleeding_risk_id = $2, hypertension_points = $3, \
            renal_points = $4, liver_points = $5, stroke_points = $6, bleeding_points = \
            $7, labile_inr_points = $8, elderly_points = $9, drugs_points = $10, \
            alcohol_points = $11, total_score = $12, risk_band = $13, modifiable_factors \
            = $14, graded_at = $15, provisional = COALESCE($16, provisional), \
            missing_items = COALESCE($17, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.has_bled_score_for_major_bleeding_risk_id)
        .bind(self.hypertension_points)
        .bind(self.renal_points)
        .bind(self.liver_points)
        .bind(self.stroke_points)
        .bind(self.bleeding_points)
        .bind(self.labile_inr_points)
        .bind(self.elderly_points)
        .bind(self.drugs_points)
        .bind(self.alcohol_points)
        .bind(self.total_score)
        .bind(&self.risk_band)
        .bind(&self.modifiable_factors)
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
    pub has_bled_score_for_major_bleeding_risk_id: PatchValue<Uuid>,
    #[serde(default)]
    pub hypertension_points: PatchNullable<i32>,
    #[serde(default)]
    pub renal_points: PatchNullable<i32>,
    #[serde(default)]
    pub liver_points: PatchNullable<i32>,
    #[serde(default)]
    pub stroke_points: PatchNullable<i32>,
    #[serde(default)]
    pub bleeding_points: PatchNullable<i32>,
    #[serde(default)]
    pub labile_inr_points: PatchNullable<i32>,
    #[serde(default)]
    pub elderly_points: PatchNullable<i32>,
    #[serde(default)]
    pub drugs_points: PatchNullable<i32>,
    #[serde(default)]
    pub alcohol_points: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub modifiable_factors: PatchValue<String>,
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
            has_bled_score_for_major_bleeding_risk_id: self.has_bled_score_for_major_bleeding_risk_id.apply(current.has_bled_score_for_major_bleeding_risk_id),
            hypertension_points: self.hypertension_points.apply(current.hypertension_points),
            renal_points: self.renal_points.apply(current.renal_points),
            liver_points: self.liver_points.apply(current.liver_points),
            stroke_points: self.stroke_points.apply(current.stroke_points),
            bleeding_points: self.bleeding_points.apply(current.bleeding_points),
            labile_inr_points: self.labile_inr_points.apply(current.labile_inr_points),
            elderly_points: self.elderly_points.apply(current.elderly_points),
            drugs_points: self.drugs_points.apply(current.drugs_points),
            alcohol_points: self.alcohol_points.apply(current.alcohol_points),
            total_score: self.total_score.apply(current.total_score),
            risk_band: self.risk_band.apply(current.risk_band),
            modifiable_factors: self.modifiable_factors.apply(current.modifiable_factors),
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
        .prefix("api/has-bled-score-for-major-bleeding-risk/has_bled_score_for_major_bleeding_risk_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
