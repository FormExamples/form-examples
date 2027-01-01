//! Hospital daily monitoring checklist module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hospital_daily_monitoring_checklists::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Hospital name.
    pub hospital_name: String,
    /// Department or site.
    pub department_or_site: String,
    /// Inspection date.
    #[validate(custom(function = "plausible_date"))]
    pub inspection_date: Option<Date>,
    /// Inspecting officer name.
    pub inspecting_officer_name: String,
    /// Inspecting officer designation.
    pub inspecting_officer_designation: String,
    /// Overall notes.
    #[validate(length(max = TEXT_MAX))]
    pub overall_notes: String,
    /// Action plan.
    #[validate(length(max = TEXT_MAX))]
    pub action_plan: String,
    /// Status.
    pub status: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hospital_daily_monitoring_checklists (hospital_name, \
            department_or_site, inspection_date, inspecting_officer_name, \
            inspecting_officer_designation, overall_notes, action_plan, status, \
            signed_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(&self.hospital_name)
        .bind(&self.department_or_site)
        .bind(self.inspection_date)
        .bind(&self.inspecting_officer_name)
        .bind(&self.inspecting_officer_designation)
        .bind(&self.overall_notes)
        .bind(&self.action_plan)
        .bind(&self.status)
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
            "UPDATE hospital_daily_monitoring_checklists SET hospital_name = $2, \
            department_or_site = $3, inspection_date = $4, inspecting_officer_name = $5, \
            inspecting_officer_designation = $6, overall_notes = $7, action_plan = $8, \
            status = $9, signed_at = $10, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(&self.hospital_name)
        .bind(&self.department_or_site)
        .bind(self.inspection_date)
        .bind(&self.inspecting_officer_name)
        .bind(&self.inspecting_officer_designation)
        .bind(&self.overall_notes)
        .bind(&self.action_plan)
        .bind(&self.status)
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
    pub hospital_name: PatchValue<String>,
    #[serde(default)]
    pub department_or_site: PatchValue<String>,
    #[serde(default)]
    pub inspection_date: PatchNullable<Date>,
    #[serde(default)]
    pub inspecting_officer_name: PatchValue<String>,
    #[serde(default)]
    pub inspecting_officer_designation: PatchValue<String>,
    #[serde(default)]
    pub overall_notes: PatchValue<String>,
    #[serde(default)]
    pub action_plan: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            hospital_name: self.hospital_name.apply(current.hospital_name),
            department_or_site: self.department_or_site.apply(current.department_or_site),
            inspection_date: self.inspection_date.apply(current.inspection_date),
            inspecting_officer_name: self.inspecting_officer_name.apply(current.inspecting_officer_name),
            inspecting_officer_designation: self.inspecting_officer_designation.apply(current.inspecting_officer_designation),
            overall_notes: self.overall_notes.apply(current.overall_notes),
            action_plan: self.action_plan.apply(current.action_plan),
            status: self.status.apply(current.status),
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
        .prefix("api/hospital-daily-monitoring-checklist/hospital_daily_monitoring_checklists/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
