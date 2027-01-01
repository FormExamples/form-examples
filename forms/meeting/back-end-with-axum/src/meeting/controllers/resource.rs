#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::resources::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub meeting_id: Uuid,
    pub position: i32,
    pub resource_type: String,
    pub name: String,
    pub quantity: Option<i32>,
    pub unit: String,
    pub url: String,
    #[validate(range(min = -9999999999.99, max = 9999999999.99))]
    pub cost_amount: Option<f64>,
    pub cost_currency: String,
    pub status: String,
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO resources (meeting_id, position, resource_type, name, quantity, \
            unit, url, cost_amount, cost_currency, status, notes) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *",
        )
        .bind(self.meeting_id)
        .bind(self.position)
        .bind(&self.resource_type)
        .bind(&self.name)
        .bind(self.quantity)
        .bind(&self.unit)
        .bind(&self.url)
        .bind(self.cost_amount)
        .bind(&self.cost_currency)
        .bind(&self.status)
        .bind(&self.notes)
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
            "UPDATE resources SET meeting_id = $2, position = $3, resource_type = $4, \
            name = $5, quantity = $6, unit = $7, url = $8, cost_amount = $9, \
            cost_currency = $10, status = $11, notes = $12, updated_at = now() WHERE id \
            = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.meeting_id)
        .bind(self.position)
        .bind(&self.resource_type)
        .bind(&self.name)
        .bind(self.quantity)
        .bind(&self.unit)
        .bind(&self.url)
        .bind(self.cost_amount)
        .bind(&self.cost_currency)
        .bind(&self.status)
        .bind(&self.notes)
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
    pub resource_type: PatchValue<String>,
    #[serde(default)]
    pub name: PatchValue<String>,
    #[serde(default)]
    pub quantity: PatchNullable<i32>,
    #[serde(default)]
    pub unit: PatchValue<String>,
    #[serde(default)]
    pub url: PatchValue<String>,
    #[serde(default)]
    pub cost_amount: PatchNullable<f64>,
    #[serde(default)]
    pub cost_currency: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            meeting_id: self.meeting_id.apply(current.meeting_id),
            position: self.position.apply(current.position),
            resource_type: self.resource_type.apply(current.resource_type),
            name: self.name.apply(current.name),
            quantity: self.quantity.apply(current.quantity),
            unit: self.unit.apply(current.unit),
            url: self.url.apply(current.url),
            cost_amount: self.cost_amount.apply(current.cost_amount),
            cost_currency: self.cost_currency.apply(current.cost_currency),
            status: self.status.apply(current.status),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/meeting/resources/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
