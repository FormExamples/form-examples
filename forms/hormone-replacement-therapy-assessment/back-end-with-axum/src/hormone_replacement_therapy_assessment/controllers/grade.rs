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
    /// Mrs total score.
    pub mrs_total_score: Option<i32>,
    /// Somatic subscale score.
    pub somatic_subscale_score: Option<i32>,
    /// Psychological subscale score.
    pub psychological_subscale_score: Option<i32>,
    /// Urogenital subscale score.
    pub urogenital_subscale_score: Option<i32>,
    /// Overall severity.
    pub overall_severity: String,
    /// Hrt eligibility.
    pub hrt_eligibility: String,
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
            "INSERT INTO grades (assessment_id, mrs_total_score, somatic_subscale_score, \
            psychological_subscale_score, urogenital_subscale_score, overall_severity, \
            hrt_eligibility, graded_at, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, COALESCE($9, FALSE), COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.mrs_total_score)
        .bind(self.somatic_subscale_score)
        .bind(self.psychological_subscale_score)
        .bind(self.urogenital_subscale_score)
        .bind(&self.overall_severity)
        .bind(&self.hrt_eligibility)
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
            "UPDATE grades SET assessment_id = $2, mrs_total_score = $3, \
            somatic_subscale_score = $4, psychological_subscale_score = $5, \
            urogenital_subscale_score = $6, overall_severity = $7, hrt_eligibility = $8, \
            graded_at = $9, provisional = COALESCE($10, provisional), missing_items = \
            COALESCE($11, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.mrs_total_score)
        .bind(self.somatic_subscale_score)
        .bind(self.psychological_subscale_score)
        .bind(self.urogenital_subscale_score)
        .bind(&self.overall_severity)
        .bind(&self.hrt_eligibility)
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
    pub mrs_total_score: PatchNullable<i32>,
    #[serde(default)]
    pub somatic_subscale_score: PatchNullable<i32>,
    #[serde(default)]
    pub psychological_subscale_score: PatchNullable<i32>,
    #[serde(default)]
    pub urogenital_subscale_score: PatchNullable<i32>,
    #[serde(default)]
    pub overall_severity: PatchValue<String>,
    #[serde(default)]
    pub hrt_eligibility: PatchValue<String>,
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
            mrs_total_score: self.mrs_total_score.apply(current.mrs_total_score),
            somatic_subscale_score: self.somatic_subscale_score.apply(current.somatic_subscale_score),
            psychological_subscale_score: self.psychological_subscale_score.apply(current.psychological_subscale_score),
            urogenital_subscale_score: self.urogenital_subscale_score.apply(current.urogenital_subscale_score),
            overall_severity: self.overall_severity.apply(current.overall_severity),
            hrt_eligibility: self.hrt_eligibility.apply(current.hrt_eligibility),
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
        .prefix("api/hormone-replacement-therapy-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
