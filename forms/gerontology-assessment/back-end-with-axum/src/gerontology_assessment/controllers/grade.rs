//! Grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Cfs score.
    pub cfs_score: Option<i32>,
    /// Cfs category.
    pub cfs_category: String,
    /// Functional domain score.
    pub functional_domain_score: Option<i32>,
    /// Cognitive domain score.
    pub cognitive_domain_score: Option<i32>,
    /// Mobility domain score.
    pub mobility_domain_score: Option<i32>,
    /// Nutrition domain score.
    pub nutrition_domain_score: Option<i32>,
    /// Polypharmacy domain score.
    pub polypharmacy_domain_score: Option<i32>,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO grades (assessment_id, cfs_score, cfs_category, \
            functional_domain_score, cognitive_domain_score, mobility_domain_score, \
            nutrition_domain_score, polypharmacy_domain_score, graded_at, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, \
            FALSE), COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.cfs_score)
        .bind(&self.cfs_category)
        .bind(self.functional_domain_score)
        .bind(self.cognitive_domain_score)
        .bind(self.mobility_domain_score)
        .bind(self.nutrition_domain_score)
        .bind(self.polypharmacy_domain_score)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE grades SET assessment_id = $2, cfs_score = $3, cfs_category = $4, \
            functional_domain_score = $5, cognitive_domain_score = $6, \
            mobility_domain_score = $7, nutrition_domain_score = $8, \
            polypharmacy_domain_score = $9, graded_at = $10, provisional = COALESCE($11, \
            provisional), missing_items = COALESCE($12, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.cfs_score)
        .bind(&self.cfs_category)
        .bind(self.functional_domain_score)
        .bind(self.cognitive_domain_score)
        .bind(self.mobility_domain_score)
        .bind(self.nutrition_domain_score)
        .bind(self.polypharmacy_domain_score)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub cfs_score: PatchNullable<i32>,
    #[serde(default)]
    pub cfs_category: PatchValue<String>,
    #[serde(default)]
    pub functional_domain_score: PatchNullable<i32>,
    #[serde(default)]
    pub cognitive_domain_score: PatchNullable<i32>,
    #[serde(default)]
    pub mobility_domain_score: PatchNullable<i32>,
    #[serde(default)]
    pub nutrition_domain_score: PatchNullable<i32>,
    #[serde(default)]
    pub polypharmacy_domain_score: PatchNullable<i32>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            cfs_score: self.cfs_score.apply(current.cfs_score),
            cfs_category: self.cfs_category.apply(current.cfs_category),
            functional_domain_score: self.functional_domain_score.apply(current.functional_domain_score),
            cognitive_domain_score: self.cognitive_domain_score.apply(current.cognitive_domain_score),
            mobility_domain_score: self.mobility_domain_score.apply(current.mobility_domain_score),
            nutrition_domain_score: self.nutrition_domain_score.apply(current.nutrition_domain_score),
            polypharmacy_domain_score: self.polypharmacy_domain_score.apply(current.polypharmacy_domain_score),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/gerontology-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
