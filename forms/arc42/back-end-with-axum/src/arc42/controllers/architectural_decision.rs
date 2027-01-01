//! Architectural decision module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::architectural_decisions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Arc42 documentation id.
    pub arc42_documentation_id: Uuid,
    /// Ordinal.
    pub ordinal: i32,
    /// Title.
    #[validate(length(max = TEXT_MAX))]
    pub title: String,
    /// Status.
    #[validate(length(max = TEXT_MAX))]
    pub status: String,
    /// Context.
    #[validate(length(max = TEXT_MAX))]
    pub context: String,
    /// Decision.
    #[validate(length(max = TEXT_MAX))]
    pub decision: String,
    /// Consequences.
    #[validate(length(max = TEXT_MAX))]
    pub consequences: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO architectural_decisions (arc42_documentation_id, ordinal, title, \
            status, context, decision, consequences) VALUES ($1, $2, $3, $4, $5, $6, $7) \
            RETURNING *",
        )
        .bind(self.arc42_documentation_id)
        .bind(self.ordinal)
        .bind(&self.title)
        .bind(&self.status)
        .bind(&self.context)
        .bind(&self.decision)
        .bind(&self.consequences)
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
            "UPDATE architectural_decisions SET arc42_documentation_id = $2, ordinal = \
            $3, title = $4, status = $5, context = $6, decision = $7, consequences = $8, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.arc42_documentation_id)
        .bind(self.ordinal)
        .bind(&self.title)
        .bind(&self.status)
        .bind(&self.context)
        .bind(&self.decision)
        .bind(&self.consequences)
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
    pub arc42_documentation_id: PatchValue<Uuid>,
    #[serde(default)]
    pub ordinal: PatchValue<i32>,
    #[serde(default)]
    pub title: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub context: PatchValue<String>,
    #[serde(default)]
    pub decision: PatchValue<String>,
    #[serde(default)]
    pub consequences: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            arc42_documentation_id: self.arc42_documentation_id.apply(current.arc42_documentation_id),
            ordinal: self.ordinal.apply(current.ordinal),
            title: self.title.apply(current.title),
            status: self.status.apply(current.status),
            context: self.context.apply(current.context),
            decision: self.decision.apply(current.decision),
            consequences: self.consequences.apply(current.consequences),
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
        .prefix("api/arc42/architectural_decisions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
