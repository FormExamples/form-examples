//! Assessment medication item module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_medication_items::Model;
use crate::support::validation::{plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Medication name.
    pub medication_name: String,
    /// Dose.
    pub dose: String,
    /// Frequency.
    pub frequency: String,
    /// Route.
    pub route: String,
    /// Prescriber.
    pub prescriber: String,
    /// Reason.
    pub reason: String,
    /// Start date.
    #[validate(custom(function = "plausible_date"))]
    pub start_date: Option<Date>,
    /// Sort order.
    pub sort_order: i32,
    /// Assessment medication id.
    pub medications_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_medication_items (medication_name, dose, frequency, \
            route, prescriber, reason, start_date, sort_order, medications_id) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(&self.medication_name)
        .bind(&self.dose)
        .bind(&self.frequency)
        .bind(&self.route)
        .bind(&self.prescriber)
        .bind(&self.reason)
        .bind(self.start_date)
        .bind(self.sort_order)
        .bind(self.medications_id)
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
            "UPDATE assessment_medication_items SET medication_name = $2, dose = $3, \
            frequency = $4, route = $5, prescriber = $6, reason = $7, start_date = $8, \
            sort_order = $9, medications_id = $10, updated_at = now() WHERE id \
            = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(&self.medication_name)
        .bind(&self.dose)
        .bind(&self.frequency)
        .bind(&self.route)
        .bind(&self.prescriber)
        .bind(&self.reason)
        .bind(self.start_date)
        .bind(self.sort_order)
        .bind(self.medications_id)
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
    pub medication_name: PatchValue<String>,
    #[serde(default)]
    pub dose: PatchValue<String>,
    #[serde(default)]
    pub frequency: PatchValue<String>,
    #[serde(default)]
    pub route: PatchValue<String>,
    #[serde(default)]
    pub prescriber: PatchValue<String>,
    #[serde(default)]
    pub reason: PatchValue<String>,
    #[serde(default)]
    pub start_date: PatchNullable<Date>,
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
    #[serde(default)]
    pub medications_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            medication_name: self.medication_name.apply(current.medication_name),
            dose: self.dose.apply(current.dose),
            frequency: self.frequency.apply(current.frequency),
            route: self.route.apply(current.route),
            prescriber: self.prescriber.apply(current.prescriber),
            reason: self.reason.apply(current.reason),
            start_date: self.start_date.apply(current.start_date),
            sort_order: self.sort_order.apply(current.sort_order),
            medications_id: self.medications_id.apply(current.medications_id),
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
        .prefix("api/patient-intake/assessment_medication_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
