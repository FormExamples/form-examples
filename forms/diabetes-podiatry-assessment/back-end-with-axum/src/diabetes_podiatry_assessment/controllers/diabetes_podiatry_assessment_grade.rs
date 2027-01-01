#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::diabetes_podiatry_assessment_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub diabetes_podiatry_assessment_id: Uuid,
    pub right_foot_risk: String,
    pub left_foot_risk: String,
    pub overall_risk: String,
    pub review_pathway: String,
    pub referral: String,
    pub review_interval_months: Option<i32>,
    pub status: String,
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
            "INSERT INTO diabetes_podiatry_assessment_grades \
            (diabetes_podiatry_assessment_id, right_foot_risk, left_foot_risk, \
            overall_risk, review_pathway, referral, review_interval_months, status, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, COALESCE($10, FALSE), COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.diabetes_podiatry_assessment_id)
        .bind(&self.right_foot_risk)
        .bind(&self.left_foot_risk)
        .bind(&self.overall_risk)
        .bind(&self.review_pathway)
        .bind(&self.referral)
        .bind(self.review_interval_months)
        .bind(&self.status)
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
            "UPDATE diabetes_podiatry_assessment_grades SET \
            diabetes_podiatry_assessment_id = $2, right_foot_risk = $3, left_foot_risk = \
            $4, overall_risk = $5, review_pathway = $6, referral = $7, \
            review_interval_months = $8, status = $9, graded_at = $10, provisional = \
            COALESCE($11, provisional), missing_items = COALESCE($12, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.diabetes_podiatry_assessment_id)
        .bind(&self.right_foot_risk)
        .bind(&self.left_foot_risk)
        .bind(&self.overall_risk)
        .bind(&self.review_pathway)
        .bind(&self.referral)
        .bind(self.review_interval_months)
        .bind(&self.status)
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
    pub diabetes_podiatry_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub right_foot_risk: PatchValue<String>,
    #[serde(default)]
    pub left_foot_risk: PatchValue<String>,
    #[serde(default)]
    pub overall_risk: PatchValue<String>,
    #[serde(default)]
    pub review_pathway: PatchValue<String>,
    #[serde(default)]
    pub referral: PatchValue<String>,
    #[serde(default)]
    pub review_interval_months: PatchNullable<i32>,
    #[serde(default)]
    pub status: PatchValue<String>,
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
            diabetes_podiatry_assessment_id: self.diabetes_podiatry_assessment_id.apply(current.diabetes_podiatry_assessment_id),
            right_foot_risk: self.right_foot_risk.apply(current.right_foot_risk),
            left_foot_risk: self.left_foot_risk.apply(current.left_foot_risk),
            overall_risk: self.overall_risk.apply(current.overall_risk),
            review_pathway: self.review_pathway.apply(current.review_pathway),
            referral: self.referral.apply(current.referral),
            review_interval_months: self.review_interval_months.apply(current.review_interval_months),
            status: self.status.apply(current.status),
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
        .prefix("api/diabetes-podiatry-assessment/diabetes_podiatry_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
