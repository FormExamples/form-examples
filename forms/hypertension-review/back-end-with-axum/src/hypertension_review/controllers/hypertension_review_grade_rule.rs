#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::hypertension_review_grade_rules::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub rule_id: String,
    pub section: String,
    pub category: String,
    pub description: String,
    pub hypertension_review_grade_id: Uuid,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO hypertension_review_grade_rules (rule_id, section, category, \
            description, hypertension_review_grade_id) VALUES ($1, $2, $3, $4, $5) RETURNING \
            *",
        )
        .bind(&self.rule_id)
        .bind(&self.section)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.hypertension_review_grade_id)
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
            "UPDATE hypertension_review_grade_rules SET rule_id = $2, section = $3, \
            category = $4, description = $5, hypertension_review_grade_id = $6, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) RETURNING *",
        )
        .bind(id)
        .bind(&self.rule_id)
        .bind(&self.section)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.hypertension_review_grade_id)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub section: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub hypertension_review_grade_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            rule_id: self.rule_id.apply(current.rule_id),
            section: self.section.apply(current.section),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            hypertension_review_grade_id: self.hypertension_review_grade_id.apply(current.hypertension_review_grade_id),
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

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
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
        .prefix("api/hypertension-review/hypertension_review_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
