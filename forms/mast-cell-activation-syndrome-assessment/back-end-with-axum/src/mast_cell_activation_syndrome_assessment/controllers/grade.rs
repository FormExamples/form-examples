#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub total_symptom_score: Option<i32>,
    pub dermatological_score: i32,
    pub gastrointestinal_score: i32,
    pub cardiovascular_score: i32,
    pub respiratory_score: i32,
    pub neurological_score: i32,
    pub organ_system_count: i32,
    pub severity_level: String,
    pub trigger_count: i32,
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
            "INSERT INTO grades (assessment_id, total_symptom_score, \
            dermatological_score, gastrointestinal_score, cardiovascular_score, \
            respiratory_score, neurological_score, organ_system_count, severity_level, \
            trigger_count, graded_at, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, FALSE), COALESCE($13, '[]')) \
            RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.total_symptom_score)
        .bind(self.dermatological_score)
        .bind(self.gastrointestinal_score)
        .bind(self.cardiovascular_score)
        .bind(self.respiratory_score)
        .bind(self.neurological_score)
        .bind(self.organ_system_count)
        .bind(&self.severity_level)
        .bind(self.trigger_count)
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
            "UPDATE grades SET assessment_id = $2, total_symptom_score = $3, \
            dermatological_score = $4, gastrointestinal_score = $5, cardiovascular_score \
            = $6, respiratory_score = $7, neurological_score = $8, organ_system_count = \
            $9, severity_level = $10, trigger_count = $11, graded_at = $12, provisional \
            = COALESCE($13, provisional), missing_items = COALESCE($14, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.total_symptom_score)
        .bind(self.dermatological_score)
        .bind(self.gastrointestinal_score)
        .bind(self.cardiovascular_score)
        .bind(self.respiratory_score)
        .bind(self.neurological_score)
        .bind(self.organ_system_count)
        .bind(&self.severity_level)
        .bind(self.trigger_count)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub total_symptom_score: PatchNullable<i32>,
    #[serde(default)]
    pub dermatological_score: PatchValue<i32>,
    #[serde(default)]
    pub gastrointestinal_score: PatchValue<i32>,
    #[serde(default)]
    pub cardiovascular_score: PatchValue<i32>,
    #[serde(default)]
    pub respiratory_score: PatchValue<i32>,
    #[serde(default)]
    pub neurological_score: PatchValue<i32>,
    #[serde(default)]
    pub organ_system_count: PatchValue<i32>,
    #[serde(default)]
    pub severity_level: PatchValue<String>,
    #[serde(default)]
    pub trigger_count: PatchValue<i32>,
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
            total_symptom_score: self.total_symptom_score.apply(current.total_symptom_score),
            dermatological_score: self.dermatological_score.apply(current.dermatological_score),
            gastrointestinal_score: self.gastrointestinal_score.apply(current.gastrointestinal_score),
            cardiovascular_score: self.cardiovascular_score.apply(current.cardiovascular_score),
            respiratory_score: self.respiratory_score.apply(current.respiratory_score),
            neurological_score: self.neurological_score.apply(current.neurological_score),
            organ_system_count: self.organ_system_count.apply(current.organ_system_count),
            severity_level: self.severity_level.apply(current.severity_level),
            trigger_count: self.trigger_count.apply(current.trigger_count),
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
        .prefix("api/mast-cell-activation-syndrome-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
