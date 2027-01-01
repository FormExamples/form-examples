//! Assessment drug allergy item module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_drug_allergy_items::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Allergen.
    pub allergen: String,
    /// Reaction type.
    pub reaction_type: String,
    /// Severity.
    pub severity: String,
    /// Timing.
    pub timing: String,
    /// Alternatives tolerated.
    #[validate(length(max = TEXT_MAX))]
    pub alternatives_tolerated: String,
    /// Sort order.
    pub sort_order: i32,
    /// Assessment drug allergy id.
    pub drug_allergies_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_drug_allergy_items (allergen, reaction_type, \
            severity, timing, alternatives_tolerated, sort_order, \
            drug_allergies_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(&self.allergen)
        .bind(&self.reaction_type)
        .bind(&self.severity)
        .bind(&self.timing)
        .bind(&self.alternatives_tolerated)
        .bind(self.sort_order)
        .bind(self.drug_allergies_id)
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
            "UPDATE assessment_drug_allergy_items SET allergen = $2, reaction_type = $3, \
            severity = $4, timing = $5, alternatives_tolerated = $6, sort_order = $7, \
            drug_allergies_id = $8, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(&self.allergen)
        .bind(&self.reaction_type)
        .bind(&self.severity)
        .bind(&self.timing)
        .bind(&self.alternatives_tolerated)
        .bind(self.sort_order)
        .bind(self.drug_allergies_id)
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
    pub allergen: PatchValue<String>,
    #[serde(default)]
    pub reaction_type: PatchValue<String>,
    #[serde(default)]
    pub severity: PatchValue<String>,
    #[serde(default)]
    pub timing: PatchValue<String>,
    #[serde(default)]
    pub alternatives_tolerated: PatchValue<String>,
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
    #[serde(default)]
    pub drug_allergies_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            allergen: self.allergen.apply(current.allergen),
            reaction_type: self.reaction_type.apply(current.reaction_type),
            severity: self.severity.apply(current.severity),
            timing: self.timing.apply(current.timing),
            alternatives_tolerated: self.alternatives_tolerated.apply(current.alternatives_tolerated),
            sort_order: self.sort_order.apply(current.sort_order),
            drug_allergies_id: self.drug_allergies_id.apply(current.drug_allergies_id),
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
        .prefix("api/allergy-assessment/assessment_drug_allergy_items/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
