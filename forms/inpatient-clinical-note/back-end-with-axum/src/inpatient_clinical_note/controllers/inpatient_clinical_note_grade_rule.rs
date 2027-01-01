//! Inpatient clinical note grade rule controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::inpatient_clinical_note_grade_rules::Model;

/// Parameters accepted when creating or updating a inpatient clinical note grade rule record.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Rule ID.
    pub rule_id: String,
    /// Engine.
    pub engine: String,
    /// Component.
    pub component: String,
    /// Band.
    pub band: String,
    /// Category.
    pub category: String,
    /// Description.
    pub description: String,
    /// Inpatient clinical note grade ID.
    pub inpatient_clinical_note_grade_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO inpatient_clinical_note_grade_rules (rule_id, engine, component, \
            band, category, description, inpatient_clinical_note_grade_id) VALUES ($1, \
            $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(&self.rule_id)
        .bind(&self.engine)
        .bind(&self.component)
        .bind(&self.band)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.inpatient_clinical_note_grade_id)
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
            "UPDATE inpatient_clinical_note_grade_rules SET rule_id = $2, engine = $3, \
            component = $4, band = $5, category = $6, description = $7, \
            inpatient_clinical_note_grade_id = $8, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(&self.rule_id)
        .bind(&self.engine)
        .bind(&self.component)
        .bind(&self.band)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.inpatient_clinical_note_grade_id)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every inpatient clinical note grade rule record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new inpatient clinical note grade rule record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Rule ID.
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    /// Engine.
    #[serde(default)]
    pub engine: PatchValue<String>,
    /// Component.
    #[serde(default)]
    pub component: PatchValue<String>,
    /// Band.
    #[serde(default)]
    pub band: PatchValue<String>,
    /// Category.
    #[serde(default)]
    pub category: PatchValue<String>,
    /// Description.
    #[serde(default)]
    pub description: PatchValue<String>,
    /// Inpatient clinical note grade ID.
    #[serde(default)]
    pub inpatient_clinical_note_grade_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            rule_id: self.rule_id.apply(current.rule_id),
            engine: self.engine.apply(current.engine),
            component: self.component.apply(current.component),
            band: self.band.apply(current.band),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            inpatient_clinical_note_grade_id: self.inpatient_clinical_note_grade_id.apply(current.inpatient_clinical_note_grade_id),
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
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

/// Update the inpatient clinical note grade rule record identified by `id`.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Remove the inpatient clinical note grade rule record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single inpatient clinical note grade rule record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the inpatient clinical note grade rules resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/inpatient-clinical-note/inpatient_clinical_note_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
