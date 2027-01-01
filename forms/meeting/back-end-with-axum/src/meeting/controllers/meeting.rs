#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::meetings::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub organizer_id: Uuid,
    pub status: String,
    pub title: String,
    pub purpose: String,
    #[validate(length(max = TEXT_MAX))]
    pub long_description: String,
    pub category: String,
    pub visibility: String,
    pub scheduled_start_at: Option<DateTimeWithTimeZone>,
    pub scheduled_end_at: Option<DateTimeWithTimeZone>,
    pub timezone: String,
    pub location: String,
    pub video_url: String,
    pub phone_number: String,
    pub dial_in_code: String,
    #[validate(length(max = TEXT_MAX))]
    pub joining_instructions: String,
    pub calendar_uid: String,
    pub summary: String,
    pub actual_start_at: Option<DateTimeWithTimeZone>,
    pub actual_end_at: Option<DateTimeWithTimeZone>,
    pub overall_result: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
    pub signed_by_name: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO meetings (organizer_id, status, title, purpose, \
            long_description, category, visibility, scheduled_start_at, \
            scheduled_end_at, timezone, location, video_url, phone_number, dial_in_code, \
            joining_instructions, calendar_uid, summary, actual_start_at, actual_end_at, \
            overall_result, additional_notes, signed_by_name, signed_at) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, \
            $19, $20, $21, $22, $23) RETURNING *",
        )
        .bind(self.organizer_id)
        .bind(&self.status)
        .bind(&self.title)
        .bind(&self.purpose)
        .bind(&self.long_description)
        .bind(&self.category)
        .bind(&self.visibility)
        .bind(self.scheduled_start_at)
        .bind(self.scheduled_end_at)
        .bind(&self.timezone)
        .bind(&self.location)
        .bind(&self.video_url)
        .bind(&self.phone_number)
        .bind(&self.dial_in_code)
        .bind(&self.joining_instructions)
        .bind(&self.calendar_uid)
        .bind(&self.summary)
        .bind(self.actual_start_at)
        .bind(self.actual_end_at)
        .bind(&self.overall_result)
        .bind(&self.additional_notes)
        .bind(&self.signed_by_name)
        .bind(self.signed_at)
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
            "UPDATE meetings SET organizer_id = $2, status = $3, title = $4, purpose = \
            $5, long_description = $6, category = $7, visibility = $8, \
            scheduled_start_at = $9, scheduled_end_at = $10, timezone = $11, location = \
            $12, video_url = $13, phone_number = $14, dial_in_code = $15, \
            joining_instructions = $16, calendar_uid = $17, summary = $18, \
            actual_start_at = $19, actual_end_at = $20, overall_result = $21, \
            additional_notes = $22, signed_by_name = $23, signed_at = $24, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($25::timestamptz IS NULL OR updated_at = $25) RETURNING *",
        )
        .bind(id)
        .bind(self.organizer_id)
        .bind(&self.status)
        .bind(&self.title)
        .bind(&self.purpose)
        .bind(&self.long_description)
        .bind(&self.category)
        .bind(&self.visibility)
        .bind(self.scheduled_start_at)
        .bind(self.scheduled_end_at)
        .bind(&self.timezone)
        .bind(&self.location)
        .bind(&self.video_url)
        .bind(&self.phone_number)
        .bind(&self.dial_in_code)
        .bind(&self.joining_instructions)
        .bind(&self.calendar_uid)
        .bind(&self.summary)
        .bind(self.actual_start_at)
        .bind(self.actual_end_at)
        .bind(&self.overall_result)
        .bind(&self.additional_notes)
        .bind(&self.signed_by_name)
        .bind(self.signed_at)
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
    pub organizer_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub title: PatchValue<String>,
    #[serde(default)]
    pub purpose: PatchValue<String>,
    #[serde(default)]
    pub long_description: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub visibility: PatchValue<String>,
    #[serde(default)]
    pub scheduled_start_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub scheduled_end_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub timezone: PatchValue<String>,
    #[serde(default)]
    pub location: PatchValue<String>,
    #[serde(default)]
    pub video_url: PatchValue<String>,
    #[serde(default)]
    pub phone_number: PatchValue<String>,
    #[serde(default)]
    pub dial_in_code: PatchValue<String>,
    #[serde(default)]
    pub joining_instructions: PatchValue<String>,
    #[serde(default)]
    pub calendar_uid: PatchValue<String>,
    #[serde(default)]
    pub summary: PatchValue<String>,
    #[serde(default)]
    pub actual_start_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub actual_end_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub overall_result: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by_name: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            organizer_id: self.organizer_id.apply(current.organizer_id),
            status: self.status.apply(current.status),
            title: self.title.apply(current.title),
            purpose: self.purpose.apply(current.purpose),
            long_description: self.long_description.apply(current.long_description),
            category: self.category.apply(current.category),
            visibility: self.visibility.apply(current.visibility),
            scheduled_start_at: self.scheduled_start_at.apply(current.scheduled_start_at),
            scheduled_end_at: self.scheduled_end_at.apply(current.scheduled_end_at),
            timezone: self.timezone.apply(current.timezone),
            location: self.location.apply(current.location),
            video_url: self.video_url.apply(current.video_url),
            phone_number: self.phone_number.apply(current.phone_number),
            dial_in_code: self.dial_in_code.apply(current.dial_in_code),
            joining_instructions: self.joining_instructions.apply(current.joining_instructions),
            calendar_uid: self.calendar_uid.apply(current.calendar_uid),
            summary: self.summary.apply(current.summary),
            actual_start_at: self.actual_start_at.apply(current.actual_start_at),
            actual_end_at: self.actual_end_at.apply(current.actual_end_at),
            overall_result: self.overall_result.apply(current.overall_result),
            additional_notes: self.additional_notes.apply(current.additional_notes),
            signed_by_name: self.signed_by_name.apply(current.signed_by_name),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/meeting/meetings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
