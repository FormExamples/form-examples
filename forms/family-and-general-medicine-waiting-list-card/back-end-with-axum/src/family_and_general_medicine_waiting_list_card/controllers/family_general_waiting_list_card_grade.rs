#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::family_general_waiting_list_card_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub family_general_waiting_list_card_id: Uuid,
    pub waiting_time_status: String,
    pub clinical_priority: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub target_wait_weeks: Option<f64>,
    pub days_waited: Option<i32>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weeks_waited: Option<f64>,
    pub days_to_target: Option<i32>,
    pub days_to_breach: Option<i32>,
    pub days_to_appointment: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub grader_notes: String,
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
            "INSERT INTO family_general_waiting_list_card_grades \
            (family_general_waiting_list_card_id, waiting_time_status, \
            clinical_priority, target_wait_weeks, days_waited, weeks_waited, \
            days_to_target, days_to_breach, days_to_appointment, grader_notes, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11, COALESCE($12, FALSE), COALESCE($13, '[]')) RETURNING *",
        )
        .bind(self.family_general_waiting_list_card_id)
        .bind(&self.waiting_time_status)
        .bind(&self.clinical_priority)
        .bind(self.target_wait_weeks)
        .bind(self.days_waited)
        .bind(self.weeks_waited)
        .bind(self.days_to_target)
        .bind(self.days_to_breach)
        .bind(self.days_to_appointment)
        .bind(&self.grader_notes)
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
            "UPDATE family_general_waiting_list_card_grades SET \
            family_general_waiting_list_card_id = $2, waiting_time_status = $3, \
            clinical_priority = $4, target_wait_weeks = $5, days_waited = $6, \
            weeks_waited = $7, days_to_target = $8, days_to_breach = $9, \
            days_to_appointment = $10, grader_notes = $11, graded_at = $12, provisional \
            = COALESCE($13, provisional), missing_items = COALESCE($14, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.family_general_waiting_list_card_id)
        .bind(&self.waiting_time_status)
        .bind(&self.clinical_priority)
        .bind(self.target_wait_weeks)
        .bind(self.days_waited)
        .bind(self.weeks_waited)
        .bind(self.days_to_target)
        .bind(self.days_to_breach)
        .bind(self.days_to_appointment)
        .bind(&self.grader_notes)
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
    pub family_general_waiting_list_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub waiting_time_status: PatchValue<String>,
    #[serde(default)]
    pub clinical_priority: PatchValue<String>,
    #[serde(default)]
    pub target_wait_weeks: PatchNullable<f64>,
    #[serde(default)]
    pub days_waited: PatchNullable<i32>,
    #[serde(default)]
    pub weeks_waited: PatchNullable<f64>,
    #[serde(default)]
    pub days_to_target: PatchNullable<i32>,
    #[serde(default)]
    pub days_to_breach: PatchNullable<i32>,
    #[serde(default)]
    pub days_to_appointment: PatchNullable<i32>,
    #[serde(default)]
    pub grader_notes: PatchValue<String>,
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
            family_general_waiting_list_card_id: self.family_general_waiting_list_card_id.apply(current.family_general_waiting_list_card_id),
            waiting_time_status: self.waiting_time_status.apply(current.waiting_time_status),
            clinical_priority: self.clinical_priority.apply(current.clinical_priority),
            target_wait_weeks: self.target_wait_weeks.apply(current.target_wait_weeks),
            days_waited: self.days_waited.apply(current.days_waited),
            weeks_waited: self.weeks_waited.apply(current.weeks_waited),
            days_to_target: self.days_to_target.apply(current.days_to_target),
            days_to_breach: self.days_to_breach.apply(current.days_to_breach),
            days_to_appointment: self.days_to_appointment.apply(current.days_to_appointment),
            grader_notes: self.grader_notes.apply(current.grader_notes),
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
        .prefix("api/family-and-general-medicine-waiting-list-card/family_general_waiting_list_card_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
