//! Inpatient clinical note problem controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::inpatient_clinical_note_problems::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Parameters accepted when creating or updating a inpatient clinical note problem record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Sort order.
    pub sort_order: i32,
    /// Problem.
    pub problem: String,
    /// Category.
    pub category: String,
    /// Status.
    pub status: String,
    /// Priority.
    pub priority: String,
    /// Onset date.
    #[validate(custom(function = "plausible_date"))]
    pub onset_date: Option<Date>,
    /// Snomed code.
    pub snomed_code: String,
    /// Progress commentary.
    #[validate(length(max = TEXT_MAX))]
    pub progress_commentary: String,
    /// Inpatient clinical note ID.
    pub inpatient_clinical_note_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO inpatient_clinical_note_problems (sort_order, problem, category, \
            status, priority, onset_date, snomed_code, progress_commentary, \
            inpatient_clinical_note_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) \
            RETURNING *",
        )
        .bind(self.sort_order)
        .bind(&self.problem)
        .bind(&self.category)
        .bind(&self.status)
        .bind(&self.priority)
        .bind(self.onset_date)
        .bind(&self.snomed_code)
        .bind(&self.progress_commentary)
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
            "UPDATE inpatient_clinical_note_problems SET sort_order = $2, problem = $3, \
            category = $4, status = $5, priority = $6, onset_date = $7, snomed_code = \
            $8, progress_commentary = $9, inpatient_clinical_note_id = $10, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.sort_order)
        .bind(&self.problem)
        .bind(&self.category)
        .bind(&self.status)
        .bind(&self.priority)
        .bind(self.onset_date)
        .bind(&self.snomed_code)
        .bind(&self.progress_commentary)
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

/// List every inpatient clinical note problem record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new inpatient clinical note problem record.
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
    /// Problem.
    #[serde(default)]
    pub problem: PatchValue<String>,
    /// Category.
    #[serde(default)]
    pub category: PatchValue<String>,
    /// Status.
    #[serde(default)]
    pub status: PatchValue<String>,
    /// Priority.
    #[serde(default)]
    pub priority: PatchValue<String>,
    /// Onset date.
    #[serde(default)]
    pub onset_date: PatchNullable<Date>,
    /// Snomed code.
    #[serde(default)]
    pub snomed_code: PatchValue<String>,
    /// Progress commentary.
    #[serde(default)]
    pub progress_commentary: PatchValue<String>,
    /// Inpatient clinical note ID.
    #[serde(default)]
    pub inpatient_clinical_note_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            sort_order: self.sort_order.apply(current.sort_order),
            problem: self.problem.apply(current.problem),
            category: self.category.apply(current.category),
            status: self.status.apply(current.status),
            priority: self.priority.apply(current.priority),
            onset_date: self.onset_date.apply(current.onset_date),
            snomed_code: self.snomed_code.apply(current.snomed_code),
            progress_commentary: self.progress_commentary.apply(current.progress_commentary),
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

/// Update the inpatient clinical note problem record identified by `id`.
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

/// Remove the inpatient clinical note problem record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single inpatient clinical note problem record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the inpatient clinical note problems resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/inpatient-clinical-note/inpatient_clinical_note_problems/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
