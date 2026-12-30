//! Assessment family pedigree module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_family_pedigrees::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Total first degree relatives.
    pub total_first_degree_relatives: Option<i32>,
    /// Total second degree relatives.
    pub total_second_degree_relatives: Option<i32>,
    /// Consanguinity in family.
    pub consanguinity_in_family: String,
    /// Consanguinity details.
    #[validate(length(max = TEXT_MAX))]
    pub consanguinity_details: String,
    /// Adoption status.
    pub adoption_status: String,
    /// Pedigree notes.
    #[validate(length(max = TEXT_MAX))]
    pub pedigree_notes: String,
    /// Three generation pedigree drawn.
    pub three_generation_pedigree_drawn: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_family_pedigrees (assessment_id, \
            total_first_degree_relatives, total_second_degree_relatives, \
            consanguinity_in_family, consanguinity_details, adoption_status, \
            pedigree_notes, three_generation_pedigree_drawn) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.total_first_degree_relatives)
        .bind(self.total_second_degree_relatives)
        .bind(&self.consanguinity_in_family)
        .bind(&self.consanguinity_details)
        .bind(&self.adoption_status)
        .bind(&self.pedigree_notes)
        .bind(&self.three_generation_pedigree_drawn)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    async fn update(&self, db: &PgPool, id: Uuid) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE assessment_family_pedigrees SET assessment_id = $2, \
            total_first_degree_relatives = $3, total_second_degree_relatives = $4, \
            consanguinity_in_family = $5, consanguinity_details = $6, adoption_status = \
            $7, pedigree_notes = $8, three_generation_pedigree_drawn = $9, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.total_first_degree_relatives)
        .bind(self.total_second_degree_relatives)
        .bind(&self.consanguinity_in_family)
        .bind(&self.consanguinity_details)
        .bind(&self.adoption_status)
        .bind(&self.pedigree_notes)
        .bind(&self.three_generation_pedigree_drawn)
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
    pub total_first_degree_relatives: PatchNullable<i32>,
    #[serde(default)]
    pub total_second_degree_relatives: PatchNullable<i32>,
    #[serde(default)]
    pub consanguinity_in_family: PatchValue<String>,
    #[serde(default)]
    pub consanguinity_details: PatchValue<String>,
    #[serde(default)]
    pub adoption_status: PatchValue<String>,
    #[serde(default)]
    pub pedigree_notes: PatchValue<String>,
    #[serde(default)]
    pub three_generation_pedigree_drawn: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            total_first_degree_relatives: self.total_first_degree_relatives.apply(current.total_first_degree_relatives),
            total_second_degree_relatives: self.total_second_degree_relatives.apply(current.total_second_degree_relatives),
            consanguinity_in_family: self.consanguinity_in_family.apply(current.consanguinity_in_family),
            consanguinity_details: self.consanguinity_details.apply(current.consanguinity_details),
            adoption_status: self.adoption_status.apply(current.adoption_status),
            pedigree_notes: self.pedigree_notes.apply(current.pedigree_notes),
            three_generation_pedigree_drawn: self.three_generation_pedigree_drawn.apply(current.three_generation_pedigree_drawn),
        }
    }
}

#[debug_handler]
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    let existing = load_item(&ctx, id).await?;
    let merged = patch.apply_to(existing);
    merged.validate().map_err(|e| unprocessable(&e))?;
    let item = merged.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id).await?.ok_or(Error::NotFound)?;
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
        .prefix("api/genetic-assessment/assessment_family_pedigrees/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
