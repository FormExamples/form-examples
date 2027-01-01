#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::records_to_releases::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub release_form_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub record_types: String,
    pub specific_date_range: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_from: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub date_to: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub specific_record_details: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO records_to_releases (release_form_id, record_types, \
            specific_date_range, date_from, date_to, specific_record_details) VALUES \
            ($1, $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.release_form_id)
        .bind(&self.record_types)
        .bind(&self.specific_date_range)
        .bind(self.date_from)
        .bind(self.date_to)
        .bind(&self.specific_record_details)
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
            "UPDATE records_to_releases SET release_form_id = $2, record_types = $3, \
            specific_date_range = $4, date_from = $5, date_to = $6, \
            specific_record_details = $7, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.release_form_id)
        .bind(&self.record_types)
        .bind(&self.specific_date_range)
        .bind(self.date_from)
        .bind(self.date_to)
        .bind(&self.specific_record_details)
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
    pub release_form_id: PatchValue<Uuid>,
    #[serde(default)]
    pub record_types: PatchValue<String>,
    #[serde(default)]
    pub specific_date_range: PatchValue<String>,
    #[serde(default)]
    pub date_from: PatchNullable<Date>,
    #[serde(default)]
    pub date_to: PatchNullable<Date>,
    #[serde(default)]
    pub specific_record_details: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            release_form_id: self.release_form_id.apply(current.release_form_id),
            record_types: self.record_types.apply(current.record_types),
            specific_date_range: self.specific_date_range.apply(current.specific_date_range),
            date_from: self.date_from.apply(current.date_from),
            date_to: self.date_to.apply(current.date_to),
            specific_record_details: self.specific_record_details.apply(current.specific_record_details),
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
        .prefix("api/medical-records-release-permission/records_to_releases/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
