//! Assessment family pedigree member module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_family_pedigree_members::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Family pedigree id.
    pub family_pedigree_id: Uuid,
    /// Relationship.
    pub relationship: String,
    /// Sex.
    pub sex: String,
    /// Age.
    pub age: Option<i32>,
    /// Alive.
    pub alive: String,
    /// Age at death.
    pub age_at_death: Option<i32>,
    /// Cause of death.
    pub cause_of_death: String,
    /// Medical conditions.
    #[validate(length(max = TEXT_MAX))]
    pub medical_conditions: String,
    /// Sort order.
    pub sort_order: i32,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_family_pedigree_members (family_pedigree_id, \
            relationship, sex, age, alive, age_at_death, cause_of_death, \
            medical_conditions, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) \
            RETURNING *",
        )
        .bind(self.family_pedigree_id)
        .bind(&self.relationship)
        .bind(&self.sex)
        .bind(self.age)
        .bind(&self.alive)
        .bind(self.age_at_death)
        .bind(&self.cause_of_death)
        .bind(&self.medical_conditions)
        .bind(self.sort_order)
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
            "UPDATE assessment_family_pedigree_members SET family_pedigree_id = $2, \
            relationship = $3, sex = $4, age = $5, alive = $6, age_at_death = $7, \
            cause_of_death = $8, medical_conditions = $9, sort_order = $10, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.family_pedigree_id)
        .bind(&self.relationship)
        .bind(&self.sex)
        .bind(self.age)
        .bind(&self.alive)
        .bind(self.age_at_death)
        .bind(&self.cause_of_death)
        .bind(&self.medical_conditions)
        .bind(self.sort_order)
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
    pub family_pedigree_id: PatchValue<Uuid>,
    #[serde(default)]
    pub relationship: PatchValue<String>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub age: PatchNullable<i32>,
    #[serde(default)]
    pub alive: PatchValue<String>,
    #[serde(default)]
    pub age_at_death: PatchNullable<i32>,
    #[serde(default)]
    pub cause_of_death: PatchValue<String>,
    #[serde(default)]
    pub medical_conditions: PatchValue<String>,
    #[serde(default)]
    pub sort_order: PatchValue<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            family_pedigree_id: self.family_pedigree_id.apply(current.family_pedigree_id),
            relationship: self.relationship.apply(current.relationship),
            sex: self.sex.apply(current.sex),
            age: self.age.apply(current.age),
            alive: self.alive.apply(current.alive),
            age_at_death: self.age_at_death.apply(current.age_at_death),
            cause_of_death: self.cause_of_death.apply(current.cause_of_death),
            medical_conditions: self.medical_conditions.apply(current.medical_conditions),
            sort_order: self.sort_order.apply(current.sort_order),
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
        .prefix("api/genetic-assessment/assessment_family_pedigree_members/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
