#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::newborn_and_infant_physical_examination_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub newborn_and_infant_physical_examination_id: Uuid,
    pub eyes_result: String,
    pub heart_result: String,
    pub hips_result: String,
    pub testes_result: String,
    pub overall_outcome: String,
    pub completeness: String,
    pub completeness_percent: Option<i32>,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO newborn_and_infant_physical_examination_grades \
            (newborn_and_infant_physical_examination_id, eyes_result, heart_result, \
            hips_result, testes_result, overall_outcome, completeness, \
            completeness_percent, graded_at, provisional, missing_items) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, COALESCE($10, FALSE), COALESCE($11, '[]')) \
            RETURNING *",
        )
        .bind(self.newborn_and_infant_physical_examination_id)
        .bind(&self.eyes_result)
        .bind(&self.heart_result)
        .bind(&self.hips_result)
        .bind(&self.testes_result)
        .bind(&self.overall_outcome)
        .bind(&self.completeness)
        .bind(self.completeness_percent)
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
            "UPDATE newborn_and_infant_physical_examination_grades SET \
            newborn_and_infant_physical_examination_id = $2, eyes_result = $3, \
            heart_result = $4, hips_result = $5, testes_result = $6, overall_outcome = \
            $7, completeness = $8, completeness_percent = $9, graded_at = $10, \
            provisional = COALESCE($11, provisional), missing_items = COALESCE($12, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.newborn_and_infant_physical_examination_id)
        .bind(&self.eyes_result)
        .bind(&self.heart_result)
        .bind(&self.hips_result)
        .bind(&self.testes_result)
        .bind(&self.overall_outcome)
        .bind(&self.completeness)
        .bind(self.completeness_percent)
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
    pub newborn_and_infant_physical_examination_id: PatchValue<Uuid>,
    #[serde(default)]
    pub eyes_result: PatchValue<String>,
    #[serde(default)]
    pub heart_result: PatchValue<String>,
    #[serde(default)]
    pub hips_result: PatchValue<String>,
    #[serde(default)]
    pub testes_result: PatchValue<String>,
    #[serde(default)]
    pub overall_outcome: PatchValue<String>,
    #[serde(default)]
    pub completeness: PatchValue<String>,
    #[serde(default)]
    pub completeness_percent: PatchNullable<i32>,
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
            newborn_and_infant_physical_examination_id: self.newborn_and_infant_physical_examination_id.apply(current.newborn_and_infant_physical_examination_id),
            eyes_result: self.eyes_result.apply(current.eyes_result),
            heart_result: self.heart_result.apply(current.heart_result),
            hips_result: self.hips_result.apply(current.hips_result),
            testes_result: self.testes_result.apply(current.testes_result),
            overall_outcome: self.overall_outcome.apply(current.overall_outcome),
            completeness: self.completeness.apply(current.completeness),
            completeness_percent: self.completeness_percent.apply(current.completeness_percent),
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
        .prefix("api/newborn-and-infant-physical-examination/newborn_and_infant_physical_examination_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
