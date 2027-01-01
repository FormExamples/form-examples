#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::pregnancy_ultrasound_test_result_grade_rules::Model;
use crate::support::validation::unprocessable;

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub rule_id: String,
    pub instrument: String,
    pub points: i32,
    pub band: String,
    pub category: String,
    pub description: String,
    pub pregnancy_ultrasound_test_result_grade_id: Uuid,
}

impl Params {
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO pregnancy_ultrasound_test_result_grade_rules (rule_id, instrument, points, band, category, description, pregnancy_ultrasound_test_result_grade_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(self.points)
        .bind(&self.band)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.pregnancy_ultrasound_test_result_grade_id)
        .fetch_one(db)
        .await
    }

    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE pregnancy_ultrasound_test_result_grade_rules SET rule_id = $2, instrument = $3, points = $4, band = $5, category = $6, description = $7, pregnancy_ultrasound_test_result_grade_id = $8, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(self.points)
        .bind(&self.band)
        .bind(&self.category)
        .bind(&self.description)
        .bind(self.pregnancy_ultrasound_test_result_grade_id)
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
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub instrument: PatchValue<String>,
    #[serde(default)]
    pub points: PatchValue<i32>,
    #[serde(default)]
    pub band: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_ultrasound_test_result_grade_id: PatchValue<Uuid>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            rule_id: self.rule_id.apply(current.rule_id),
            instrument: self.instrument.apply(current.instrument),
            points: self.points.apply(current.points),
            band: self.band.apply(current.band),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
            pregnancy_ultrasound_test_result_grade_id: self.pregnancy_ultrasound_test_result_grade_id.apply(current.pregnancy_ultrasound_test_result_grade_id),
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
        .prefix("api/pregnancy-ultrasound-test-result/pregnancy_ultrasound_test_result_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
