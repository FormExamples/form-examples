#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::return_to_work_grade_flags::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub return_to_work_grade_id: Uuid,
    pub flag_code: String,
    pub flag_title: String,
    pub flag_category: String,
    pub flag_priority: String,
    #[validate(length(max = TEXT_MAX))]
    pub flag_evidence: String,
    #[validate(length(max = TEXT_MAX))]
    pub flag_recommendation: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO return_to_work_grade_flags (return_to_work_grade_id, flag_code, \
            flag_title, flag_category, flag_priority, flag_evidence, \
            flag_recommendation) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.return_to_work_grade_id)
        .bind(&self.flag_code)
        .bind(&self.flag_title)
        .bind(&self.flag_category)
        .bind(&self.flag_priority)
        .bind(&self.flag_evidence)
        .bind(&self.flag_recommendation)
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
            "UPDATE return_to_work_grade_flags SET return_to_work_grade_id = $2, \
            flag_code = $3, flag_title = $4, flag_category = $5, flag_priority = $6, \
            flag_evidence = $7, flag_recommendation = $8, updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.return_to_work_grade_id)
        .bind(&self.flag_code)
        .bind(&self.flag_title)
        .bind(&self.flag_category)
        .bind(&self.flag_priority)
        .bind(&self.flag_evidence)
        .bind(&self.flag_recommendation)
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
    pub return_to_work_grade_id: PatchValue<Uuid>,
    #[serde(default)]
    pub flag_code: PatchValue<String>,
    #[serde(default)]
    pub flag_title: PatchValue<String>,
    #[serde(default)]
    pub flag_category: PatchValue<String>,
    #[serde(default)]
    pub flag_priority: PatchValue<String>,
    #[serde(default)]
    pub flag_evidence: PatchValue<String>,
    #[serde(default)]
    pub flag_recommendation: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            return_to_work_grade_id: self.return_to_work_grade_id.apply(current.return_to_work_grade_id),
            flag_code: self.flag_code.apply(current.flag_code),
            flag_title: self.flag_title.apply(current.flag_title),
            flag_category: self.flag_category.apply(current.flag_category),
            flag_priority: self.flag_priority.apply(current.flag_priority),
            flag_evidence: self.flag_evidence.apply(current.flag_evidence),
            flag_recommendation: self.flag_recommendation.apply(current.flag_recommendation),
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
        .prefix("api/return-to-work/return_to_work_grade_flags/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
