//! Vehicle title application grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::vehicle_title_application_grades::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Vehicle title application id.
    pub vehicle_title_application_id: Uuid,
    /// Application class.
    pub application_class: String,
    /// Vin status.
    pub vin_status: String,
    /// Odometer disclosure required.
    pub odometer_disclosure_required: String,
    /// Brand or lien issue.
    pub brand_or_lien_issue: String,
    /// Outstanding item count.
    pub outstanding_item_count: i32,
    /// State rule known.
    pub state_rule_known: String,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO vehicle_title_application_grades (vehicle_title_application_id, \
            application_class, vin_status, odometer_disclosure_required, \
            brand_or_lien_issue, outstanding_item_count, state_rule_known, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            COALESCE($9, FALSE), COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.vehicle_title_application_id)
        .bind(&self.application_class)
        .bind(&self.vin_status)
        .bind(&self.odometer_disclosure_required)
        .bind(&self.brand_or_lien_issue)
        .bind(self.outstanding_item_count)
        .bind(&self.state_rule_known)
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
            "UPDATE vehicle_title_application_grades SET vehicle_title_application_id = \
            $2, application_class = $3, vin_status = $4, odometer_disclosure_required = \
            $5, brand_or_lien_issue = $6, outstanding_item_count = $7, state_rule_known \
            = $8, graded_at = $9, provisional = COALESCE($10, provisional), \
            missing_items = COALESCE($11, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.vehicle_title_application_id)
        .bind(&self.application_class)
        .bind(&self.vin_status)
        .bind(&self.odometer_disclosure_required)
        .bind(&self.brand_or_lien_issue)
        .bind(self.outstanding_item_count)
        .bind(&self.state_rule_known)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub vehicle_title_application_id: PatchValue<Uuid>,
    #[serde(default)]
    pub application_class: PatchValue<String>,
    #[serde(default)]
    pub vin_status: PatchValue<String>,
    #[serde(default)]
    pub odometer_disclosure_required: PatchValue<String>,
    #[serde(default)]
    pub brand_or_lien_issue: PatchValue<String>,
    #[serde(default)]
    pub outstanding_item_count: PatchValue<i32>,
    #[serde(default)]
    pub state_rule_known: PatchValue<String>,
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
            vehicle_title_application_id: self.vehicle_title_application_id.apply(current.vehicle_title_application_id),
            application_class: self.application_class.apply(current.application_class),
            vin_status: self.vin_status.apply(current.vin_status),
            odometer_disclosure_required: self.odometer_disclosure_required.apply(current.odometer_disclosure_required),
            brand_or_lien_issue: self.brand_or_lien_issue.apply(current.brand_or_lien_issue),
            outstanding_item_count: self.outstanding_item_count.apply(current.outstanding_item_count),
            state_rule_known: self.state_rule_known.apply(current.state_rule_known),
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

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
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
        .prefix("api/united-states-vehicle-title-and-registration-application/vehicle_title_application_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
