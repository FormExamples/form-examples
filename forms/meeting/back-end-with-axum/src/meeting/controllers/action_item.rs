#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::action_items::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub meeting_id: Uuid,
    pub position: i32,
    pub title: String,
    #[validate(length(max = TEXT_MAX))]
    pub description: String,
    pub owner_name: String,
    pub owner_email: String,
    #[validate(custom(function = "plausible_date"))]
    pub due_date: Option<Date>,
    pub priority: String,
    pub status: String,
    pub completed_at: Option<DateTimeWithTimeZone>,
    pub external_reference: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO action_items (meeting_id, position, title, description, \
            owner_name, owner_email, due_date, priority, status, completed_at, \
            external_reference) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) \
            RETURNING *",
        )
        .bind(self.meeting_id)
        .bind(self.position)
        .bind(&self.title)
        .bind(&self.description)
        .bind(&self.owner_name)
        .bind(&self.owner_email)
        .bind(self.due_date)
        .bind(&self.priority)
        .bind(&self.status)
        .bind(self.completed_at)
        .bind(&self.external_reference)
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
            "UPDATE action_items SET meeting_id = $2, position = $3, title = $4, \
            description = $5, owner_name = $6, owner_email = $7, due_date = $8, priority \
            = $9, status = $10, completed_at = $11, external_reference = $12, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.meeting_id)
        .bind(self.position)
        .bind(&self.title)
        .bind(&self.description)
        .bind(&self.owner_name)
        .bind(&self.owner_email)
        .bind(self.due_date)
        .bind(&self.priority)
        .bind(&self.status)
        .bind(self.completed_at)
        .bind(&self.external_reference)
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
    pub meeting_id: PatchValue<Uuid>,
    #[serde(default)]
    pub position: PatchValue<i32>,
    #[serde(default)]
    pub title: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub owner_name: PatchValue<String>,
    #[serde(default)]
    pub owner_email: PatchValue<String>,
    #[serde(default)]
    pub due_date: PatchNullable<Date>,
    #[serde(default)]
    pub priority: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub completed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub external_reference: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            meeting_id: self.meeting_id.apply(current.meeting_id),
            position: self.position.apply(current.position),
            title: self.title.apply(current.title),
            description: self.description.apply(current.description),
            owner_name: self.owner_name.apply(current.owner_name),
            owner_email: self.owner_email.apply(current.owner_email),
            due_date: self.due_date.apply(current.due_date),
            priority: self.priority.apply(current.priority),
            status: self.status.apply(current.status),
            completed_at: self.completed_at.apply(current.completed_at),
            external_reference: self.external_reference.apply(current.external_reference),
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
        .prefix("api/meeting/action_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
