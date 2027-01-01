#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::smoking_alcohols::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub smoking_status: String,
    pub cigarettes_per_day: Option<i32>,
    pub years_since_quit: Option<i32>,
    #[validate(range(min = -9999.99, max = 9999.99))]
    pub alcohol_units_per_week: Option<f64>,
    pub alcohol_frequency: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO smoking_alcohols (assessment_id, smoking_status, \
            cigarettes_per_day, years_since_quit, alcohol_units_per_week, \
            alcohol_frequency) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.smoking_status)
        .bind(self.cigarettes_per_day)
        .bind(self.years_since_quit)
        .bind(self.alcohol_units_per_week)
        .bind(&self.alcohol_frequency)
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
            "UPDATE smoking_alcohols SET assessment_id = $2, smoking_status = $3, \
            cigarettes_per_day = $4, years_since_quit = $5, alcohol_units_per_week = $6, \
            alcohol_frequency = $7, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.smoking_status)
        .bind(self.cigarettes_per_day)
        .bind(self.years_since_quit)
        .bind(self.alcohol_units_per_week)
        .bind(&self.alcohol_frequency)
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
    pub smoking_status: PatchValue<String>,
    #[serde(default)]
    pub cigarettes_per_day: PatchNullable<i32>,
    #[serde(default)]
    pub years_since_quit: PatchNullable<i32>,
    #[serde(default)]
    pub alcohol_units_per_week: PatchNullable<f64>,
    #[serde(default)]
    pub alcohol_frequency: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            smoking_status: self.smoking_status.apply(current.smoking_status),
            cigarettes_per_day: self.cigarettes_per_day.apply(current.cigarettes_per_day),
            years_since_quit: self.years_since_quit.apply(current.years_since_quit),
            alcohol_units_per_week: self.alcohol_units_per_week.apply(current.alcohol_units_per_week),
            alcohol_frequency: self.alcohol_frequency.apply(current.alcohol_frequency),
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
        .prefix("api/heart-health-check/smoking_alcohols/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
