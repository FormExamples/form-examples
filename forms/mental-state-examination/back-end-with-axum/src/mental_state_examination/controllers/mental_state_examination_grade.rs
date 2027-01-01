#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::mental_state_examination_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub mental_state_examination_id: Uuid,
    pub status: String,
    pub risk_level: String,
    pub completeness_percent: Option<i32>,
    pub appearance_behaviour_documented: String,
    pub speech_documented: String,
    pub emotion_documented: String,
    pub perception_documented: String,
    pub thought_documented: String,
    pub insight_documented: String,
    pub cognition_documented: String,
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
            "INSERT INTO mental_state_examination_grades (mental_state_examination_id, \
            status, risk_level, completeness_percent, appearance_behaviour_documented, \
            speech_documented, emotion_documented, perception_documented, \
            thought_documented, insight_documented, cognition_documented, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, COALESCE($13, FALSE), COALESCE($14, '[]')) RETURNING *",
        )
        .bind(self.mental_state_examination_id)
        .bind(&self.status)
        .bind(&self.risk_level)
        .bind(self.completeness_percent)
        .bind(&self.appearance_behaviour_documented)
        .bind(&self.speech_documented)
        .bind(&self.emotion_documented)
        .bind(&self.perception_documented)
        .bind(&self.thought_documented)
        .bind(&self.insight_documented)
        .bind(&self.cognition_documented)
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
            "UPDATE mental_state_examination_grades SET mental_state_examination_id = $2, \
            status = $3, risk_level = $4, completeness_percent = $5, \
            appearance_behaviour_documented = $6, speech_documented = $7, \
            emotion_documented = $8, perception_documented = $9, thought_documented = \
            $10, insight_documented = $11, cognition_documented = $12, graded_at = $13, \
            provisional = COALESCE($14, provisional), missing_items = COALESCE($15, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.mental_state_examination_id)
        .bind(&self.status)
        .bind(&self.risk_level)
        .bind(self.completeness_percent)
        .bind(&self.appearance_behaviour_documented)
        .bind(&self.speech_documented)
        .bind(&self.emotion_documented)
        .bind(&self.perception_documented)
        .bind(&self.thought_documented)
        .bind(&self.insight_documented)
        .bind(&self.cognition_documented)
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
    pub mental_state_examination_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub risk_level: PatchValue<String>,
    #[serde(default)]
    pub completeness_percent: PatchNullable<i32>,
    #[serde(default)]
    pub appearance_behaviour_documented: PatchValue<String>,
    #[serde(default)]
    pub speech_documented: PatchValue<String>,
    #[serde(default)]
    pub emotion_documented: PatchValue<String>,
    #[serde(default)]
    pub perception_documented: PatchValue<String>,
    #[serde(default)]
    pub thought_documented: PatchValue<String>,
    #[serde(default)]
    pub insight_documented: PatchValue<String>,
    #[serde(default)]
    pub cognition_documented: PatchValue<String>,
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
            mental_state_examination_id: self.mental_state_examination_id.apply(current.mental_state_examination_id),
            status: self.status.apply(current.status),
            risk_level: self.risk_level.apply(current.risk_level),
            completeness_percent: self.completeness_percent.apply(current.completeness_percent),
            appearance_behaviour_documented: self.appearance_behaviour_documented.apply(current.appearance_behaviour_documented),
            speech_documented: self.speech_documented.apply(current.speech_documented),
            emotion_documented: self.emotion_documented.apply(current.emotion_documented),
            perception_documented: self.perception_documented.apply(current.perception_documented),
            thought_documented: self.thought_documented.apply(current.thought_documented),
            insight_documented: self.insight_documented.apply(current.insight_documented),
            cognition_documented: self.cognition_documented.apply(current.cognition_documented),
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
        .prefix("api/mental-state-examination/mental_state_examination_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
