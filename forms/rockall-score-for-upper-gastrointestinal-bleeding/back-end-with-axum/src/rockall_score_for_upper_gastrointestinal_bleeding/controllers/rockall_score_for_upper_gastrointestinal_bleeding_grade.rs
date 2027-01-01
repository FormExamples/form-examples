#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::rockall_score_for_upper_gastrointestinal_bleeding_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub rockall_score_for_upper_gastrointestinal_bleeding_id: Uuid,
    pub age_points: Option<i32>,
    pub shock_points: Option<i32>,
    pub comorbidity_points: Option<i32>,
    pub clinical_score: Option<i32>,
    pub diagnosis_points: Option<i32>,
    pub stigmata_points: Option<i32>,
    pub full_score: Option<i32>,
    pub risk_band: String,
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
            "INSERT INTO rockall_score_for_upper_gastrointestinal_bleeding_grades \
            (rockall_score_for_upper_gastrointestinal_bleeding_id, age_points, \
            shock_points, comorbidity_points, clinical_score, diagnosis_points, \
            stigmata_points, full_score, risk_band, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            COALESCE($11, FALSE), COALESCE($12, '[]')) RETURNING *",
        )
        .bind(self.rockall_score_for_upper_gastrointestinal_bleeding_id)
        .bind(self.age_points)
        .bind(self.shock_points)
        .bind(self.comorbidity_points)
        .bind(self.clinical_score)
        .bind(self.diagnosis_points)
        .bind(self.stigmata_points)
        .bind(self.full_score)
        .bind(&self.risk_band)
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
            "UPDATE rockall_score_for_upper_gastrointestinal_bleeding_grades SET \
            rockall_score_for_upper_gastrointestinal_bleeding_id = $2, age_points = $3, \
            shock_points = $4, comorbidity_points = $5, clinical_score = $6, \
            diagnosis_points = $7, stigmata_points = $8, full_score = $9, risk_band = \
            $10, graded_at = $11, provisional = COALESCE($12, provisional), \
            missing_items = COALESCE($13, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) RETURNING *",
        )
        .bind(id)
        .bind(self.rockall_score_for_upper_gastrointestinal_bleeding_id)
        .bind(self.age_points)
        .bind(self.shock_points)
        .bind(self.comorbidity_points)
        .bind(self.clinical_score)
        .bind(self.diagnosis_points)
        .bind(self.stigmata_points)
        .bind(self.full_score)
        .bind(&self.risk_band)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub rockall_score_for_upper_gastrointestinal_bleeding_id: PatchValue<Uuid>,
    #[serde(default)]
    pub age_points: PatchNullable<i32>,
    #[serde(default)]
    pub shock_points: PatchNullable<i32>,
    #[serde(default)]
    pub comorbidity_points: PatchNullable<i32>,
    #[serde(default)]
    pub clinical_score: PatchNullable<i32>,
    #[serde(default)]
    pub diagnosis_points: PatchNullable<i32>,
    #[serde(default)]
    pub stigmata_points: PatchNullable<i32>,
    #[serde(default)]
    pub full_score: PatchNullable<i32>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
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
            rockall_score_for_upper_gastrointestinal_bleeding_id: self.rockall_score_for_upper_gastrointestinal_bleeding_id.apply(current.rockall_score_for_upper_gastrointestinal_bleeding_id),
            age_points: self.age_points.apply(current.age_points),
            shock_points: self.shock_points.apply(current.shock_points),
            comorbidity_points: self.comorbidity_points.apply(current.comorbidity_points),
            clinical_score: self.clinical_score.apply(current.clinical_score),
            diagnosis_points: self.diagnosis_points.apply(current.diagnosis_points),
            stigmata_points: self.stigmata_points.apply(current.stigmata_points),
            full_score: self.full_score.apply(current.full_score),
            risk_band: self.risk_band.apply(current.risk_band),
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
        .prefix("api/rockall-score-for-upper-gastrointestinal-bleeding/rockall_score_for_upper_gastrointestinal_bleeding_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
