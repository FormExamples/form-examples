#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::curb_65_pneumonia_severity_score_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub curb_65_pneumonia_severity_score_id: Uuid,
    pub confusion_score: Option<i32>,
    pub urea_score: Option<i32>,
    pub respiratory_rate_score: Option<i32>,
    pub blood_pressure_score: Option<i32>,
    pub age_score: Option<i32>,
    pub total_score: Option<i32>,
    pub score_variant: String,
    pub risk_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommended_setting: String,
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
            "INSERT INTO curb_65_pneumonia_severity_score_grades \
            (curb_65_pneumonia_severity_score_id, confusion_score, urea_score, \
            respiratory_rate_score, blood_pressure_score, age_score, total_score, \
            score_variant, risk_band, recommended_setting, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            COALESCE($12, FALSE), COALESCE($13, '[]')) RETURNING *",
        )
        .bind(self.curb_65_pneumonia_severity_score_id)
        .bind(self.confusion_score)
        .bind(self.urea_score)
        .bind(self.respiratory_rate_score)
        .bind(self.blood_pressure_score)
        .bind(self.age_score)
        .bind(self.total_score)
        .bind(&self.score_variant)
        .bind(&self.risk_band)
        .bind(&self.recommended_setting)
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
            "UPDATE curb_65_pneumonia_severity_score_grades SET \
            curb_65_pneumonia_severity_score_id = $2, confusion_score = $3, urea_score = \
            $4, respiratory_rate_score = $5, blood_pressure_score = $6, age_score = $7, \
            total_score = $8, score_variant = $9, risk_band = $10, recommended_setting = \
            $11, graded_at = $12, provisional = COALESCE($13, provisional), \
            missing_items = COALESCE($14, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.curb_65_pneumonia_severity_score_id)
        .bind(self.confusion_score)
        .bind(self.urea_score)
        .bind(self.respiratory_rate_score)
        .bind(self.blood_pressure_score)
        .bind(self.age_score)
        .bind(self.total_score)
        .bind(&self.score_variant)
        .bind(&self.risk_band)
        .bind(&self.recommended_setting)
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
    pub curb_65_pneumonia_severity_score_id: PatchValue<Uuid>,
    #[serde(default)]
    pub confusion_score: PatchNullable<i32>,
    #[serde(default)]
    pub urea_score: PatchNullable<i32>,
    #[serde(default)]
    pub respiratory_rate_score: PatchNullable<i32>,
    #[serde(default)]
    pub blood_pressure_score: PatchNullable<i32>,
    #[serde(default)]
    pub age_score: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub score_variant: PatchValue<String>,
    #[serde(default)]
    pub risk_band: PatchValue<String>,
    #[serde(default)]
    pub recommended_setting: PatchValue<String>,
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
            curb_65_pneumonia_severity_score_id: self.curb_65_pneumonia_severity_score_id.apply(current.curb_65_pneumonia_severity_score_id),
            confusion_score: self.confusion_score.apply(current.confusion_score),
            urea_score: self.urea_score.apply(current.urea_score),
            respiratory_rate_score: self.respiratory_rate_score.apply(current.respiratory_rate_score),
            blood_pressure_score: self.blood_pressure_score.apply(current.blood_pressure_score),
            age_score: self.age_score.apply(current.age_score),
            total_score: self.total_score.apply(current.total_score),
            score_variant: self.score_variant.apply(current.score_variant),
            risk_band: self.risk_band.apply(current.risk_band),
            recommended_setting: self.recommended_setting.apply(current.recommended_setting),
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
        .prefix("api/curb-65-pneumonia-severity-score/curb_65_pneumonia_severity_score_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
