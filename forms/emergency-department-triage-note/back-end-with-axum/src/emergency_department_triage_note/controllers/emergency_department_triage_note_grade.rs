#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::emergency_department_triage_note_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub emergency_department_triage_note_id: Uuid,
    pub news2_total: Option<i32>,
    pub news2_any_parameter_three: String,
    pub priority_level: Option<i32>,
    pub priority_colour: String,
    pub priority_name: String,
    pub target_minutes: Option<i32>,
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
            "INSERT INTO emergency_department_triage_note_grades \
            (emergency_department_triage_note_id, news2_total, \
            news2_any_parameter_three, priority_level, priority_colour, priority_name, \
            target_minutes, graded_at, provisional, missing_items) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, COALESCE($9, FALSE), COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.emergency_department_triage_note_id)
        .bind(self.news2_total)
        .bind(&self.news2_any_parameter_three)
        .bind(self.priority_level)
        .bind(&self.priority_colour)
        .bind(&self.priority_name)
        .bind(self.target_minutes)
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
            "UPDATE emergency_department_triage_note_grades SET \
            emergency_department_triage_note_id = $2, news2_total = $3, \
            news2_any_parameter_three = $4, priority_level = $5, priority_colour = $6, \
            priority_name = $7, target_minutes = $8, graded_at = $9, provisional = \
            COALESCE($10, provisional), missing_items = COALESCE($11, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.emergency_department_triage_note_id)
        .bind(self.news2_total)
        .bind(&self.news2_any_parameter_three)
        .bind(self.priority_level)
        .bind(&self.priority_colour)
        .bind(&self.priority_name)
        .bind(self.target_minutes)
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
    pub emergency_department_triage_note_id: PatchValue<Uuid>,
    #[serde(default)]
    pub news2_total: PatchNullable<i32>,
    #[serde(default)]
    pub news2_any_parameter_three: PatchValue<String>,
    #[serde(default)]
    pub priority_level: PatchNullable<i32>,
    #[serde(default)]
    pub priority_colour: PatchValue<String>,
    #[serde(default)]
    pub priority_name: PatchValue<String>,
    #[serde(default)]
    pub target_minutes: PatchNullable<i32>,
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
            emergency_department_triage_note_id: self.emergency_department_triage_note_id.apply(current.emergency_department_triage_note_id),
            news2_total: self.news2_total.apply(current.news2_total),
            news2_any_parameter_three: self.news2_any_parameter_three.apply(current.news2_any_parameter_three),
            priority_level: self.priority_level.apply(current.priority_level),
            priority_colour: self.priority_colour.apply(current.priority_colour),
            priority_name: self.priority_name.apply(current.priority_name),
            target_minutes: self.target_minutes.apply(current.target_minutes),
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
        .prefix("api/emergency-department-triage-note/emergency_department_triage_note_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
