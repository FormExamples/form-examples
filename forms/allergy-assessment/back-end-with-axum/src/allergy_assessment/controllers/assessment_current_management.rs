//! Assessment current management module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_current_managements::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Antihistamines.
    pub antihistamines: String,
    /// Antihistamine details.
    #[validate(length(max = TEXT_MAX))]
    pub antihistamine_details: String,
    /// Nasal steroids.
    pub nasal_steroids: String,
    /// Adrenaline auto injector.
    pub adrenaline_auto_injector: String,
    /// Immunotherapy.
    pub immunotherapy: String,
    /// Immunotherapy details.
    #[validate(length(max = TEXT_MAX))]
    pub immunotherapy_details: String,
    /// Biologics.
    pub biologics: String,
    /// Biologic details.
    #[validate(length(max = TEXT_MAX))]
    pub biologic_details: String,
    /// Allergen avoidance strategies.
    #[validate(length(max = TEXT_MAX))]
    pub allergen_avoidance_strategies: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_current_managements (assessment_id, antihistamines, \
            antihistamine_details, nasal_steroids, adrenaline_auto_injector, \
            immunotherapy, immunotherapy_details, biologics, biologic_details, \
            allergen_avoidance_strategies) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, \
            $10) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.antihistamines)
        .bind(&self.antihistamine_details)
        .bind(&self.nasal_steroids)
        .bind(&self.adrenaline_auto_injector)
        .bind(&self.immunotherapy)
        .bind(&self.immunotherapy_details)
        .bind(&self.biologics)
        .bind(&self.biologic_details)
        .bind(&self.allergen_avoidance_strategies)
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
            "UPDATE assessment_current_managements SET assessment_id = $2, antihistamines \
            = $3, antihistamine_details = $4, nasal_steroids = $5, \
            adrenaline_auto_injector = $6, immunotherapy = $7, immunotherapy_details = \
            $8, biologics = $9, biologic_details = $10, allergen_avoidance_strategies = \
            $11, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.antihistamines)
        .bind(&self.antihistamine_details)
        .bind(&self.nasal_steroids)
        .bind(&self.adrenaline_auto_injector)
        .bind(&self.immunotherapy)
        .bind(&self.immunotherapy_details)
        .bind(&self.biologics)
        .bind(&self.biologic_details)
        .bind(&self.allergen_avoidance_strategies)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub antihistamines: PatchValue<String>,
    #[serde(default)]
    pub antihistamine_details: PatchValue<String>,
    #[serde(default)]
    pub nasal_steroids: PatchValue<String>,
    #[serde(default)]
    pub adrenaline_auto_injector: PatchValue<String>,
    #[serde(default)]
    pub immunotherapy: PatchValue<String>,
    #[serde(default)]
    pub immunotherapy_details: PatchValue<String>,
    #[serde(default)]
    pub biologics: PatchValue<String>,
    #[serde(default)]
    pub biologic_details: PatchValue<String>,
    #[serde(default)]
    pub allergen_avoidance_strategies: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            antihistamines: self.antihistamines.apply(current.antihistamines),
            antihistamine_details: self.antihistamine_details.apply(current.antihistamine_details),
            nasal_steroids: self.nasal_steroids.apply(current.nasal_steroids),
            adrenaline_auto_injector: self.adrenaline_auto_injector.apply(current.adrenaline_auto_injector),
            immunotherapy: self.immunotherapy.apply(current.immunotherapy),
            immunotherapy_details: self.immunotherapy_details.apply(current.immunotherapy_details),
            biologics: self.biologics.apply(current.biologics),
            biologic_details: self.biologic_details.apply(current.biologic_details),
            allergen_avoidance_strategies: self.allergen_avoidance_strategies.apply(current.allergen_avoidance_strategies),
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
        .prefix("api/allergy-assessment/assessment_current_managements/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
