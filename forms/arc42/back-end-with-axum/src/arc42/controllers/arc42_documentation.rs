#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::arc42_documentations::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub architecture_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub author_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub author_role: String,
    #[validate(custom(function = "plausible_date"))]
    pub document_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub introduction: String,
    #[validate(length(max = TEXT_MAX))]
    pub business_context_description: String,
    #[validate(length(max = TEXT_MAX))]
    pub technical_context_description: String,
    #[validate(length(max = TEXT_MAX))]
    pub solution_strategy_summary: String,
    #[validate(length(max = TEXT_MAX))]
    pub top_level_decomposition_summary: String,
    #[validate(length(max = TEXT_MAX))]
    pub building_block_overview: String,
    #[validate(length(max = TEXT_MAX))]
    pub runtime_overview: String,
    #[validate(length(max = TEXT_MAX))]
    pub deployment_overview: String,
    #[validate(length(max = TEXT_MAX))]
    pub crosscutting_overview: String,
    #[validate(length(max = TEXT_MAX))]
    pub quality_tree_summary: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommendation: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_notes: String,
    #[validate(length(max = TEXT_MAX))]
    pub signed_by: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO arc42_documentations (architecture_id, author_name, author_role, \
            document_date, introduction, business_context_description, \
            technical_context_description, solution_strategy_summary, \
            top_level_decomposition_summary, building_block_overview, runtime_overview, \
            deployment_overview, crosscutting_overview, quality_tree_summary, \
            recommendation, additional_notes, signed_by, signed_at) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) \
            RETURNING *",
        )
        .bind(self.architecture_id)
        .bind(&self.author_name)
        .bind(&self.author_role)
        .bind(self.document_date)
        .bind(&self.introduction)
        .bind(&self.business_context_description)
        .bind(&self.technical_context_description)
        .bind(&self.solution_strategy_summary)
        .bind(&self.top_level_decomposition_summary)
        .bind(&self.building_block_overview)
        .bind(&self.runtime_overview)
        .bind(&self.deployment_overview)
        .bind(&self.crosscutting_overview)
        .bind(&self.quality_tree_summary)
        .bind(&self.recommendation)
        .bind(&self.additional_notes)
        .bind(&self.signed_by)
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
            "UPDATE arc42_documentations SET architecture_id = $2, author_name = $3, \
            author_role = $4, document_date = $5, introduction = $6, \
            business_context_description = $7, technical_context_description = $8, \
            solution_strategy_summary = $9, top_level_decomposition_summary = $10, \
            building_block_overview = $11, runtime_overview = $12, deployment_overview = \
            $13, crosscutting_overview = $14, quality_tree_summary = $15, recommendation \
            = $16, additional_notes = $17, signed_by = $18, signed_at = $19, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($20::timestamptz IS NULL OR updated_at = $20) RETURNING *",
        )
        .bind(id)
        .bind(self.architecture_id)
        .bind(&self.author_name)
        .bind(&self.author_role)
        .bind(self.document_date)
        .bind(&self.introduction)
        .bind(&self.business_context_description)
        .bind(&self.technical_context_description)
        .bind(&self.solution_strategy_summary)
        .bind(&self.top_level_decomposition_summary)
        .bind(&self.building_block_overview)
        .bind(&self.runtime_overview)
        .bind(&self.deployment_overview)
        .bind(&self.crosscutting_overview)
        .bind(&self.quality_tree_summary)
        .bind(&self.recommendation)
        .bind(&self.additional_notes)
        .bind(&self.signed_by)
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
    pub architecture_id: PatchValue<Uuid>,
    #[serde(default)]
    pub author_name: PatchValue<String>,
    #[serde(default)]
    pub author_role: PatchValue<String>,
    #[serde(default)]
    pub document_date: PatchNullable<Date>,
    #[serde(default)]
    pub introduction: PatchValue<String>,
    #[serde(default)]
    pub business_context_description: PatchValue<String>,
    #[serde(default)]
    pub technical_context_description: PatchValue<String>,
    #[serde(default)]
    pub solution_strategy_summary: PatchValue<String>,
    #[serde(default)]
    pub top_level_decomposition_summary: PatchValue<String>,
    #[serde(default)]
    pub building_block_overview: PatchValue<String>,
    #[serde(default)]
    pub runtime_overview: PatchValue<String>,
    #[serde(default)]
    pub deployment_overview: PatchValue<String>,
    #[serde(default)]
    pub crosscutting_overview: PatchValue<String>,
    #[serde(default)]
    pub quality_tree_summary: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub additional_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            architecture_id: self.architecture_id.apply(current.architecture_id),
            author_name: self.author_name.apply(current.author_name),
            author_role: self.author_role.apply(current.author_role),
            document_date: self.document_date.apply(current.document_date),
            introduction: self.introduction.apply(current.introduction),
            business_context_description: self.business_context_description.apply(current.business_context_description),
            technical_context_description: self.technical_context_description.apply(current.technical_context_description),
            solution_strategy_summary: self.solution_strategy_summary.apply(current.solution_strategy_summary),
            top_level_decomposition_summary: self.top_level_decomposition_summary.apply(current.top_level_decomposition_summary),
            building_block_overview: self.building_block_overview.apply(current.building_block_overview),
            runtime_overview: self.runtime_overview.apply(current.runtime_overview),
            deployment_overview: self.deployment_overview.apply(current.deployment_overview),
            crosscutting_overview: self.crosscutting_overview.apply(current.crosscutting_overview),
            quality_tree_summary: self.quality_tree_summary.apply(current.quality_tree_summary),
            recommendation: self.recommendation.apply(current.recommendation),
            additional_notes: self.additional_notes.apply(current.additional_notes),
            signed_by: self.signed_by.apply(current.signed_by),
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
        .prefix("api/arc42/arc42_documentations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
