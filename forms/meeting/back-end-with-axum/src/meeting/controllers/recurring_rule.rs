#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::recurring_rules::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub meeting_id: Uuid,
    pub frequency: String,
    pub interval_count: i32,
    pub by_day_of_week: String,
    pub by_day_of_month: Option<i32>,
    pub by_set_position: Option<i32>,
    pub by_month_of_year: Option<i32>,
    pub series_count: Option<i32>,
    pub series_until: Option<DateTimeWithTimeZone>,
    pub timezone: String,
    pub rrule_text: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO recurring_rules (meeting_id, frequency, interval_count, \
            by_day_of_week, by_day_of_month, by_set_position, by_month_of_year, \
            series_count, series_until, timezone, rrule_text) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11) RETURNING *",
        )
        .bind(self.meeting_id)
        .bind(&self.frequency)
        .bind(self.interval_count)
        .bind(&self.by_day_of_week)
        .bind(self.by_day_of_month)
        .bind(self.by_set_position)
        .bind(self.by_month_of_year)
        .bind(self.series_count)
        .bind(self.series_until)
        .bind(&self.timezone)
        .bind(&self.rrule_text)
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
            "UPDATE recurring_rules SET meeting_id = $2, frequency = $3, interval_count = \
            $4, by_day_of_week = $5, by_day_of_month = $6, by_set_position = $7, \
            by_month_of_year = $8, series_count = $9, series_until = $10, timezone = \
            $11, rrule_text = $12, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.meeting_id)
        .bind(&self.frequency)
        .bind(self.interval_count)
        .bind(&self.by_day_of_week)
        .bind(self.by_day_of_month)
        .bind(self.by_set_position)
        .bind(self.by_month_of_year)
        .bind(self.series_count)
        .bind(self.series_until)
        .bind(&self.timezone)
        .bind(&self.rrule_text)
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
    pub meeting_id: PatchValue<Uuid>,
    #[serde(default)]
    pub frequency: PatchValue<String>,
    #[serde(default)]
    pub interval_count: PatchValue<i32>,
    #[serde(default)]
    pub by_day_of_week: PatchValue<String>,
    #[serde(default)]
    pub by_day_of_month: PatchNullable<i32>,
    #[serde(default)]
    pub by_set_position: PatchNullable<i32>,
    #[serde(default)]
    pub by_month_of_year: PatchNullable<i32>,
    #[serde(default)]
    pub series_count: PatchNullable<i32>,
    #[serde(default)]
    pub series_until: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub timezone: PatchValue<String>,
    #[serde(default)]
    pub rrule_text: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            meeting_id: self.meeting_id.apply(current.meeting_id),
            frequency: self.frequency.apply(current.frequency),
            interval_count: self.interval_count.apply(current.interval_count),
            by_day_of_week: self.by_day_of_week.apply(current.by_day_of_week),
            by_day_of_month: self.by_day_of_month.apply(current.by_day_of_month),
            by_set_position: self.by_set_position.apply(current.by_set_position),
            by_month_of_year: self.by_month_of_year.apply(current.by_month_of_year),
            series_count: self.series_count.apply(current.series_count),
            series_until: self.series_until.apply(current.series_until),
            timezone: self.timezone.apply(current.timezone),
            rrule_text: self.rrule_text.apply(current.rrule_text),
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
        .prefix("api/meeting/recurring_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
