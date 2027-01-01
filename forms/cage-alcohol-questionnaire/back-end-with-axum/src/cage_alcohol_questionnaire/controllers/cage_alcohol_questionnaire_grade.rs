#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::cage_alcohol_questionnaire_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub cage_alcohol_questionnaire_id: Uuid,
    pub cut_down_point: Option<i32>,
    pub annoyed_point: Option<i32>,
    pub guilty_point: Option<i32>,
    pub eye_opener_point: Option<i32>,
    pub total_score: Option<i32>,
    pub interpretation: String,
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
            "INSERT INTO cage_alcohol_questionnaire_grades \
            (cage_alcohol_questionnaire_id, cut_down_point, annoyed_point, guilty_point, \
            eye_opener_point, total_score, interpretation, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, FALSE), \
            COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.cage_alcohol_questionnaire_id)
        .bind(self.cut_down_point)
        .bind(self.annoyed_point)
        .bind(self.guilty_point)
        .bind(self.eye_opener_point)
        .bind(self.total_score)
        .bind(&self.interpretation)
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
            "UPDATE cage_alcohol_questionnaire_grades SET cage_alcohol_questionnaire_id = \
            $2, cut_down_point = $3, annoyed_point = $4, guilty_point = $5, \
            eye_opener_point = $6, total_score = $7, interpretation = $8, graded_at = \
            $9, provisional = COALESCE($10, provisional), missing_items = COALESCE($11, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.cage_alcohol_questionnaire_id)
        .bind(self.cut_down_point)
        .bind(self.annoyed_point)
        .bind(self.guilty_point)
        .bind(self.eye_opener_point)
        .bind(self.total_score)
        .bind(&self.interpretation)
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
    pub cage_alcohol_questionnaire_id: PatchValue<Uuid>,
    #[serde(default)]
    pub cut_down_point: PatchNullable<i32>,
    #[serde(default)]
    pub annoyed_point: PatchNullable<i32>,
    #[serde(default)]
    pub guilty_point: PatchNullable<i32>,
    #[serde(default)]
    pub eye_opener_point: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub interpretation: PatchValue<String>,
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
            cage_alcohol_questionnaire_id: self.cage_alcohol_questionnaire_id.apply(current.cage_alcohol_questionnaire_id),
            cut_down_point: self.cut_down_point.apply(current.cut_down_point),
            annoyed_point: self.annoyed_point.apply(current.annoyed_point),
            guilty_point: self.guilty_point.apply(current.guilty_point),
            eye_opener_point: self.eye_opener_point.apply(current.eye_opener_point),
            total_score: self.total_score.apply(current.total_score),
            interpretation: self.interpretation.apply(current.interpretation),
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
        .prefix("api/cage-alcohol-questionnaire/cage_alcohol_questionnaire_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
