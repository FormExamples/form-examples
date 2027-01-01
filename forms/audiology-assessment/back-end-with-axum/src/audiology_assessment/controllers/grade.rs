#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub right_pta_db: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub left_pta_db: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub better_ear_pta_db: Option<f64>,
    pub right_hearing_grade: String,
    pub left_hearing_grade: String,
    pub overall_hearing_grade: String,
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
            "INSERT INTO grades (assessment_id, right_pta_db, left_pta_db, \
            better_ear_pta_db, right_hearing_grade, left_hearing_grade, \
            overall_hearing_grade, graded_at, provisional, missing_items) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, COALESCE($9, FALSE), COALESCE($10, '[]')) \
            RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.right_pta_db)
        .bind(self.left_pta_db)
        .bind(self.better_ear_pta_db)
        .bind(&self.right_hearing_grade)
        .bind(&self.left_hearing_grade)
        .bind(&self.overall_hearing_grade)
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
            "UPDATE grades SET assessment_id = $2, right_pta_db = $3, left_pta_db = $4, \
            better_ear_pta_db = $5, right_hearing_grade = $6, left_hearing_grade = $7, \
            overall_hearing_grade = $8, graded_at = $9, provisional = COALESCE($10, \
            provisional), missing_items = COALESCE($11, missing_items), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.right_pta_db)
        .bind(self.left_pta_db)
        .bind(self.better_ear_pta_db)
        .bind(&self.right_hearing_grade)
        .bind(&self.left_hearing_grade)
        .bind(&self.overall_hearing_grade)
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
    pub right_pta_db: PatchNullable<f64>,
    #[serde(default)]
    pub left_pta_db: PatchNullable<f64>,
    #[serde(default)]
    pub better_ear_pta_db: PatchNullable<f64>,
    #[serde(default)]
    pub right_hearing_grade: PatchValue<String>,
    #[serde(default)]
    pub left_hearing_grade: PatchValue<String>,
    #[serde(default)]
    pub overall_hearing_grade: PatchValue<String>,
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
            right_pta_db: self.right_pta_db.apply(current.right_pta_db),
            left_pta_db: self.left_pta_db.apply(current.left_pta_db),
            better_ear_pta_db: self.better_ear_pta_db.apply(current.better_ear_pta_db),
            right_hearing_grade: self.right_hearing_grade.apply(current.right_hearing_grade),
            left_hearing_grade: self.left_hearing_grade.apply(current.left_hearing_grade),
            overall_hearing_grade: self.overall_hearing_grade.apply(current.overall_hearing_grade),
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
        .prefix("api/audiology-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
