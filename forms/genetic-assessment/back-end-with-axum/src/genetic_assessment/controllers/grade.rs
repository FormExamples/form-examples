//! Grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Risk level.
    pub risk_level: String,
    /// Total risk score.
    pub total_risk_score: Option<i32>,
    /// Cancer genetics score.
    pub cancer_genetics_score: i32,
    /// Cardiovascular genetics score.
    pub cardiovascular_genetics_score: i32,
    /// Neurogenetics score.
    pub neurogenetics_score: i32,
    /// Reproductive genetics score.
    pub reproductive_genetics_score: i32,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO grades (assessment_id, risk_level, total_risk_score, \
            cancer_genetics_score, cardiovascular_genetics_score, neurogenetics_score, \
            reproductive_genetics_score, graded_at, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, FALSE), COALESCE($10, '[]')) \
            RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.risk_level)
        .bind(self.total_risk_score)
        .bind(self.cancer_genetics_score)
        .bind(self.cardiovascular_genetics_score)
        .bind(self.neurogenetics_score)
        .bind(self.reproductive_genetics_score)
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
            "UPDATE grades SET assessment_id = $2, risk_level = $3, total_risk_score = \
            $4, cancer_genetics_score = $5, cardiovascular_genetics_score = $6, \
            neurogenetics_score = $7, reproductive_genetics_score = $8, graded_at = $9, \
            provisional = COALESCE($10, provisional), missing_items = COALESCE($11, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.risk_level)
        .bind(self.total_risk_score)
        .bind(self.cancer_genetics_score)
        .bind(self.cardiovascular_genetics_score)
        .bind(self.neurogenetics_score)
        .bind(self.reproductive_genetics_score)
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

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub risk_level: PatchValue<String>,
    #[serde(default)]
    pub total_risk_score: PatchNullable<i32>,
    #[serde(default)]
    pub cancer_genetics_score: PatchValue<i32>,
    #[serde(default)]
    pub cardiovascular_genetics_score: PatchValue<i32>,
    #[serde(default)]
    pub neurogenetics_score: PatchValue<i32>,
    #[serde(default)]
    pub reproductive_genetics_score: PatchValue<i32>,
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
            assessment_id: self.assessment_id.apply(current.assessment_id),
            risk_level: self.risk_level.apply(current.risk_level),
            total_risk_score: self.total_risk_score.apply(current.total_risk_score),
            cancer_genetics_score: self.cancer_genetics_score.apply(current.cancer_genetics_score),
            cardiovascular_genetics_score: self.cardiovascular_genetics_score.apply(current.cardiovascular_genetics_score),
            neurogenetics_score: self.neurogenetics_score.apply(current.neurogenetics_score),
            reproductive_genetics_score: self.reproductive_genetics_score.apply(current.reproductive_genetics_score),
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

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/genetic-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
