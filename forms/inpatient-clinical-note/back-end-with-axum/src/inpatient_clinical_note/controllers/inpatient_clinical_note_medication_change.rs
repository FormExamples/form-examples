//! Inpatient clinical note medication change controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::inpatient_clinical_note_medication_changes::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Parameters accepted when creating or updating a inpatient clinical note medication change record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Sort order.
    pub sort_order: i32,
    /// Drug name.
    pub drug_name: String,
    /// Action.
    pub action: String,
    /// Dose.
    pub dose: String,
    /// Route.
    pub route: String,
    /// Frequency.
    pub frequency: String,
    /// Indication.
    pub indication: String,
    /// Is antimicrobial.
    pub is_antimicrobial: String,
    /// Review date.
    #[validate(custom(function = "plausible_date"))]
    pub review_date: Option<Date>,
    /// Stop date.
    #[validate(custom(function = "plausible_date"))]
    pub stop_date: Option<Date>,
    /// Dmd code.
    pub dmd_code: String,
    /// Notes.
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
    /// Inpatient clinical note ID.
    pub inpatient_clinical_note_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO inpatient_clinical_note_medication_changes (sort_order, \
            drug_name, action, dose, route, frequency, indication, is_antimicrobial, \
            review_date, stop_date, dmd_code, notes, inpatient_clinical_note_id) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.sort_order)
        .bind(&self.drug_name)
        .bind(&self.action)
        .bind(&self.dose)
        .bind(&self.route)
        .bind(&self.frequency)
        .bind(&self.indication)
        .bind(&self.is_antimicrobial)
        .bind(self.review_date)
        .bind(self.stop_date)
        .bind(&self.dmd_code)
        .bind(&self.notes)
        .bind(self.inpatient_clinical_note_id)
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
            "UPDATE inpatient_clinical_note_medication_changes SET sort_order = $2, \
            drug_name = $3, action = $4, dose = $5, route = $6, frequency = $7, \
            indication = $8, is_antimicrobial = $9, review_date = $10, stop_date = $11, \
            dmd_code = $12, notes = $13, inpatient_clinical_note_id = $14, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.sort_order)
        .bind(&self.drug_name)
        .bind(&self.action)
        .bind(&self.dose)
        .bind(&self.route)
        .bind(&self.frequency)
        .bind(&self.indication)
        .bind(&self.is_antimicrobial)
        .bind(self.review_date)
        .bind(self.stop_date)
        .bind(&self.dmd_code)
        .bind(&self.notes)
        .bind(self.inpatient_clinical_note_id)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every inpatient clinical note medication change record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new inpatient clinical note medication change record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Sort order.
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
    /// Drug name.
    #[serde(default)]
    pub drug_name: PatchValue<String>,
    /// Action.
    #[serde(default)]
    pub action: PatchValue<String>,
    /// Dose.
    #[serde(default)]
    pub dose: PatchValue<String>,
    /// Route.
    #[serde(default)]
    pub route: PatchValue<String>,
    /// Frequency.
    #[serde(default)]
    pub frequency: PatchValue<String>,
    /// Indication.
    #[serde(default)]
    pub indication: PatchValue<String>,
    /// Is antimicrobial.
    #[serde(default)]
    pub is_antimicrobial: PatchValue<String>,
    /// Review date.
    #[serde(default)]
    pub review_date: PatchNullable<Date>,
    /// Stop date.
    #[serde(default)]
    pub stop_date: PatchNullable<Date>,
    /// Dmd code.
    #[serde(default)]
    pub dmd_code: PatchValue<String>,
    /// Notes.
    #[serde(default)]
    pub notes: PatchValue<String>,
    /// Inpatient clinical note ID.
    #[serde(default)]
    pub inpatient_clinical_note_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            sort_order: self.sort_order.apply(current.sort_order),
            drug_name: self.drug_name.apply(current.drug_name),
            action: self.action.apply(current.action),
            dose: self.dose.apply(current.dose),
            route: self.route.apply(current.route),
            frequency: self.frequency.apply(current.frequency),
            indication: self.indication.apply(current.indication),
            is_antimicrobial: self.is_antimicrobial.apply(current.is_antimicrobial),
            review_date: self.review_date.apply(current.review_date),
            stop_date: self.stop_date.apply(current.stop_date),
            dmd_code: self.dmd_code.apply(current.dmd_code),
            notes: self.notes.apply(current.notes),
            inpatient_clinical_note_id: self.inpatient_clinical_note_id.apply(current.inpatient_clinical_note_id),
        }
    }
}

/// Merge patch.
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

/// Update the inpatient clinical note medication change record identified by `id`.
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

/// Remove the inpatient clinical note medication change record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single inpatient clinical note medication change record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the inpatient clinical note medication changes resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/inpatient-clinical-note/inpatient_clinical_note_medication_changes/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
