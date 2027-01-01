//! Meeting grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::meeting_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Meeting id.
    pub meeting_id: Uuid,
    /// Duration minutes.
    pub duration_minutes: Option<i32>,
    /// Agenda item count.
    pub agenda_item_count: i32,
    /// Participant count.
    pub participant_count: i32,
    /// Accepted count.
    pub accepted_count: i32,
    /// Declined count.
    pub declined_count: i32,
    /// Attended count.
    pub attended_count: i32,
    /// Action item count.
    pub action_item_count: i32,
    /// Output count.
    pub output_count: i32,
    /// Outcome count.
    pub outcome_count: i32,
    /// Completion status.
    pub completion_status: String,
    /// Overall health.
    pub overall_health: String,
    /// Override reason.
    pub override_reason: String,
    /// Notes.
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
    /// Signed by.
    pub signed_by: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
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
            "INSERT INTO meeting_grades (meeting_id, duration_minutes, agenda_item_count, \
            participant_count, accepted_count, declined_count, attended_count, \
            action_item_count, output_count, outcome_count, completion_status, \
            overall_health, override_reason, notes, signed_by, signed_at, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13, $14, $15, $16, $17, COALESCE($18, FALSE), COALESCE($19, \
            '[]')) RETURNING *",
        )
        .bind(self.meeting_id)
        .bind(self.duration_minutes)
        .bind(self.agenda_item_count)
        .bind(self.participant_count)
        .bind(self.accepted_count)
        .bind(self.declined_count)
        .bind(self.attended_count)
        .bind(self.action_item_count)
        .bind(self.output_count)
        .bind(self.outcome_count)
        .bind(&self.completion_status)
        .bind(&self.overall_health)
        .bind(&self.override_reason)
        .bind(&self.notes)
        .bind(&self.signed_by)
        .bind(self.signed_at)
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
            "UPDATE meeting_grades SET meeting_id = $2, duration_minutes = $3, \
            agenda_item_count = $4, participant_count = $5, accepted_count = $6, \
            declined_count = $7, attended_count = $8, action_item_count = $9, \
            output_count = $10, outcome_count = $11, completion_status = $12, \
            overall_health = $13, override_reason = $14, notes = $15, signed_by = $16, \
            signed_at = $17, graded_at = $18, provisional = COALESCE($19, provisional), \
            missing_items = COALESCE($20, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($21::timestamptz IS NULL OR updated_at = $21) RETURNING *",
        )
        .bind(id)
        .bind(self.meeting_id)
        .bind(self.duration_minutes)
        .bind(self.agenda_item_count)
        .bind(self.participant_count)
        .bind(self.accepted_count)
        .bind(self.declined_count)
        .bind(self.attended_count)
        .bind(self.action_item_count)
        .bind(self.output_count)
        .bind(self.outcome_count)
        .bind(&self.completion_status)
        .bind(&self.overall_health)
        .bind(&self.override_reason)
        .bind(&self.notes)
        .bind(&self.signed_by)
        .bind(self.signed_at)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub meeting_id: PatchValue<Uuid>,
    #[serde(default)]
    pub duration_minutes: PatchNullable<i32>,
    #[serde(default)]
    pub agenda_item_count: PatchValue<i32>,
    #[serde(default)]
    pub participant_count: PatchValue<i32>,
    #[serde(default)]
    pub accepted_count: PatchValue<i32>,
    #[serde(default)]
    pub declined_count: PatchValue<i32>,
    #[serde(default)]
    pub attended_count: PatchValue<i32>,
    #[serde(default)]
    pub action_item_count: PatchValue<i32>,
    #[serde(default)]
    pub output_count: PatchValue<i32>,
    #[serde(default)]
    pub outcome_count: PatchValue<i32>,
    #[serde(default)]
    pub completion_status: PatchValue<String>,
    #[serde(default)]
    pub overall_health: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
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
            meeting_id: self.meeting_id.apply(current.meeting_id),
            duration_minutes: self.duration_minutes.apply(current.duration_minutes),
            agenda_item_count: self.agenda_item_count.apply(current.agenda_item_count),
            participant_count: self.participant_count.apply(current.participant_count),
            accepted_count: self.accepted_count.apply(current.accepted_count),
            declined_count: self.declined_count.apply(current.declined_count),
            attended_count: self.attended_count.apply(current.attended_count),
            action_item_count: self.action_item_count.apply(current.action_item_count),
            output_count: self.output_count.apply(current.output_count),
            outcome_count: self.outcome_count.apply(current.outcome_count),
            completion_status: self.completion_status.apply(current.completion_status),
            overall_health: self.overall_health.apply(current.overall_health),
            override_reason: self.override_reason.apply(current.override_reason),
            notes: self.notes.apply(current.notes),
            signed_by: self.signed_by.apply(current.signed_by),
            signed_at: self.signed_at.apply(current.signed_at),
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

/// Update.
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
        .prefix("api/meeting/meeting_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
