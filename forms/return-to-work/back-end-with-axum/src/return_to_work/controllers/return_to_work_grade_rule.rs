#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::return_to_work_grade_rules::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub return_to_work_grade_id: Uuid,
    pub rule_code: String,
    pub rule_title: String,
    pub rule_band: String,
    pub rule_priority: String,
    pub rule_kind: String,
    #[validate(length(max = TEXT_MAX))]
    pub rule_evidence: String,
    #[validate(length(max = TEXT_MAX))]
    pub rule_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO return_to_work_grade_rules (return_to_work_grade_id, rule_code, \
            rule_title, rule_band, rule_priority, rule_kind, rule_evidence, rule_notes) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.return_to_work_grade_id)
        .bind(&self.rule_code)
        .bind(&self.rule_title)
        .bind(&self.rule_band)
        .bind(&self.rule_priority)
        .bind(&self.rule_kind)
        .bind(&self.rule_evidence)
        .bind(&self.rule_notes)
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
            "UPDATE return_to_work_grade_rules SET return_to_work_grade_id = $2, \
            rule_code = $3, rule_title = $4, rule_band = $5, rule_priority = $6, \
            rule_kind = $7, rule_evidence = $8, rule_notes = $9, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.return_to_work_grade_id)
        .bind(&self.rule_code)
        .bind(&self.rule_title)
        .bind(&self.rule_band)
        .bind(&self.rule_priority)
        .bind(&self.rule_kind)
        .bind(&self.rule_evidence)
        .bind(&self.rule_notes)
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
    pub rule_code: PatchValue<String>,
    #[serde(default)]
    pub rule_title: PatchValue<String>,
    #[serde(default)]
    pub rule_band: PatchValue<String>,
    #[serde(default)]
    pub rule_priority: PatchValue<String>,
    #[serde(default)]
    pub rule_kind: PatchValue<String>,
    #[serde(default)]
    pub rule_evidence: PatchValue<String>,
    #[serde(default)]
    pub rule_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            return_to_work_grade_id: self.return_to_work_grade_id.apply(current.return_to_work_grade_id),
            rule_code: self.rule_code.apply(current.rule_code),
            rule_title: self.rule_title.apply(current.rule_title),
            rule_band: self.rule_band.apply(current.rule_band),
            rule_priority: self.rule_priority.apply(current.rule_priority),
            rule_kind: self.rule_kind.apply(current.rule_kind),
            rule_evidence: self.rule_evidence.apply(current.rule_evidence),
            rule_notes: self.rule_notes.apply(current.rule_notes),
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
        .prefix("api/return-to-work/return_to_work_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
