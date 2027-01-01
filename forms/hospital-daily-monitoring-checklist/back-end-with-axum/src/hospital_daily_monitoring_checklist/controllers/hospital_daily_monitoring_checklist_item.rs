//! Hospital daily monitoring checklist item module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hospital_daily_monitoring_checklist_items::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Hospital daily monitoring checklist ID.
    pub hospital_daily_monitoring_checklist_id: Uuid,
    /// Item code.
    pub item_code: String,
    /// Section number.
    pub section_number: i32,
    /// Section title.
    pub section_title: String,
    /// Item text.
    #[validate(length(max = TEXT_MAX))]
    pub item_text: String,
    /// Status.
    pub status: String,
    /// Remarks.
    #[validate(length(max = TEXT_MAX))]
    pub remarks: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hospital_daily_monitoring_checklist_items \
            (hospital_daily_monitoring_checklist_id, item_code, section_number, \
            section_title, item_text, status, remarks) VALUES ($1, $2, $3, $4, $5, $6, \
            $7) RETURNING *",
        )
        .bind(self.hospital_daily_monitoring_checklist_id)
        .bind(&self.item_code)
        .bind(self.section_number)
        .bind(&self.section_title)
        .bind(&self.item_text)
        .bind(&self.status)
        .bind(&self.remarks)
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
            "UPDATE hospital_daily_monitoring_checklist_items SET \
            hospital_daily_monitoring_checklist_id = $2, item_code = $3, section_number \
            = $4, section_title = $5, item_text = $6, status = $7, remarks = $8, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.hospital_daily_monitoring_checklist_id)
        .bind(&self.item_code)
        .bind(self.section_number)
        .bind(&self.section_title)
        .bind(&self.item_text)
        .bind(&self.status)
        .bind(&self.remarks)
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
    pub hospital_daily_monitoring_checklist_id: PatchValue<Uuid>,
    #[serde(default)]
    pub item_code: PatchValue<String>,
    #[serde(default)]
    pub section_number: PatchValue<i32>,
    #[serde(default)]
    pub section_title: PatchValue<String>,
    #[serde(default)]
    pub item_text: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub remarks: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            hospital_daily_monitoring_checklist_id: self.hospital_daily_monitoring_checklist_id.apply(current.hospital_daily_monitoring_checklist_id),
            item_code: self.item_code.apply(current.item_code),
            section_number: self.section_number.apply(current.section_number),
            section_title: self.section_title.apply(current.section_title),
            item_text: self.item_text.apply(current.item_text),
            status: self.status.apply(current.status),
            remarks: self.remarks.apply(current.remarks),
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
        .prefix("api/hospital-daily-monitoring-checklist/hospital_daily_monitoring_checklist_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
