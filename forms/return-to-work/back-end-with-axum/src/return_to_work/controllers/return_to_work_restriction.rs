#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::return_to_work_restrictions::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub return_to_work_id: Uuid,
    pub kind: String,
    pub severity: String,
    pub quantitative_limit: String,
    pub notes: String,
    #[validate(custom(function = "plausible_date"))]
    pub start_date: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub end_date: Option<Date>,
    pub priority_rank: i32,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO return_to_work_restrictions (return_to_work_id, kind, severity, \
            quantitative_limit, notes, start_date, end_date, priority_rank) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.return_to_work_id)
        .bind(&self.kind)
        .bind(&self.severity)
        .bind(&self.quantitative_limit)
        .bind(&self.notes)
        .bind(self.start_date)
        .bind(self.end_date)
        .bind(self.priority_rank)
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
            "UPDATE return_to_work_restrictions SET return_to_work_id = $2, kind = $3, \
            severity = $4, quantitative_limit = $5, notes = $6, start_date = $7, \
            end_date = $8, priority_rank = $9, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.return_to_work_id)
        .bind(&self.kind)
        .bind(&self.severity)
        .bind(&self.quantitative_limit)
        .bind(&self.notes)
        .bind(self.start_date)
        .bind(self.end_date)
        .bind(self.priority_rank)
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
    pub return_to_work_id: PatchValue<Uuid>,
    #[serde(default)]
    pub kind: PatchValue<String>,
    #[serde(default)]
    pub severity: PatchValue<String>,
    #[serde(default)]
    pub quantitative_limit: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub start_date: PatchNullable<Date>,
    #[serde(default)]
    pub end_date: PatchNullable<Date>,
    #[serde(default)]
    pub priority_rank: PatchValue<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            return_to_work_id: self.return_to_work_id.apply(current.return_to_work_id),
            kind: self.kind.apply(current.kind),
            severity: self.severity.apply(current.severity),
            quantitative_limit: self.quantitative_limit.apply(current.quantitative_limit),
            notes: self.notes.apply(current.notes),
            start_date: self.start_date.apply(current.start_date),
            end_date: self.end_date.apply(current.end_date),
            priority_rank: self.priority_rank.apply(current.priority_rank),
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
        .prefix("api/return-to-work/return_to_work_restrictions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
