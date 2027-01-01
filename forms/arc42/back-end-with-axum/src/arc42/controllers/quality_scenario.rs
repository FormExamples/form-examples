//! Quality scenario module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::quality_scenarios::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Arc42 documentation id.
    pub arc42_documentation_id: Uuid,
    /// Ordinal.
    pub ordinal: i32,
    /// Source.
    #[validate(length(max = TEXT_MAX))]
    pub source: String,
    /// Stimulus.
    #[validate(length(max = TEXT_MAX))]
    pub stimulus: String,
    /// Artifact.
    #[validate(length(max = TEXT_MAX))]
    pub artifact: String,
    /// Response.
    #[validate(length(max = TEXT_MAX))]
    pub response: String,
    /// Measure.
    #[validate(length(max = TEXT_MAX))]
    pub measure: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO quality_scenarios (arc42_documentation_id, ordinal, source, \
            stimulus, artifact, response, measure) VALUES ($1, $2, $3, $4, $5, $6, $7) \
            RETURNING *",
        )
        .bind(self.arc42_documentation_id)
        .bind(self.ordinal)
        .bind(&self.source)
        .bind(&self.stimulus)
        .bind(&self.artifact)
        .bind(&self.response)
        .bind(&self.measure)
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
            "UPDATE quality_scenarios SET arc42_documentation_id = $2, ordinal = $3, \
            source = $4, stimulus = $5, artifact = $6, response = $7, measure = $8, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.arc42_documentation_id)
        .bind(self.ordinal)
        .bind(&self.source)
        .bind(&self.stimulus)
        .bind(&self.artifact)
        .bind(&self.response)
        .bind(&self.measure)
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
    pub arc42_documentation_id: PatchValue<Uuid>,
    #[serde(default)]
    pub ordinal: PatchValue<i32>,
    #[serde(default)]
    pub source: PatchValue<String>,
    #[serde(default)]
    pub stimulus: PatchValue<String>,
    #[serde(default)]
    pub artifact: PatchValue<String>,
    #[serde(default)]
    pub response: PatchValue<String>,
    #[serde(default)]
    pub measure: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            arc42_documentation_id: self.arc42_documentation_id.apply(current.arc42_documentation_id),
            ordinal: self.ordinal.apply(current.ordinal),
            source: self.source.apply(current.source),
            stimulus: self.stimulus.apply(current.stimulus),
            artifact: self.artifact.apply(current.artifact),
            response: self.response.apply(current.response),
            measure: self.measure.apply(current.measure),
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
        .prefix("api/arc42/quality_scenarios/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
