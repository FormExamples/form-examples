//! Assessment satisfaction ratings module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_satisfaction_ratings::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Overall satisfaction score.
    #[validate(range(min = -99.9, max = 99.9))]
    pub overall_satisfaction_score: Option<f64>,
    /// Self care satisfaction score.
    #[validate(range(min = -99.9, max = 99.9))]
    pub self_care_satisfaction_score: Option<f64>,
    /// Productivity satisfaction score.
    #[validate(range(min = -99.9, max = 99.9))]
    pub productivity_satisfaction_score: Option<f64>,
    /// Leisure satisfaction score.
    #[validate(range(min = -99.9, max = 99.9))]
    pub leisure_satisfaction_score: Option<f64>,
    /// Satisfaction notes.
    #[validate(length(max = TEXT_MAX))]
    pub satisfaction_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_satisfaction_ratings (assessment_id, \
            overall_satisfaction_score, self_care_satisfaction_score, \
            productivity_satisfaction_score, leisure_satisfaction_score, \
            satisfaction_notes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.overall_satisfaction_score)
        .bind(self.self_care_satisfaction_score)
        .bind(self.productivity_satisfaction_score)
        .bind(self.leisure_satisfaction_score)
        .bind(&self.satisfaction_notes)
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
            "UPDATE assessment_satisfaction_ratings SET assessment_id = $2, \
            overall_satisfaction_score = $3, self_care_satisfaction_score = $4, \
            productivity_satisfaction_score = $5, leisure_satisfaction_score = $6, \
            satisfaction_notes = $7, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.overall_satisfaction_score)
        .bind(self.self_care_satisfaction_score)
        .bind(self.productivity_satisfaction_score)
        .bind(self.leisure_satisfaction_score)
        .bind(&self.satisfaction_notes)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub overall_satisfaction_score: PatchNullable<f64>,
    #[serde(default)]
    pub self_care_satisfaction_score: PatchNullable<f64>,
    #[serde(default)]
    pub productivity_satisfaction_score: PatchNullable<f64>,
    #[serde(default)]
    pub leisure_satisfaction_score: PatchNullable<f64>,
    #[serde(default)]
    pub satisfaction_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            overall_satisfaction_score: self.overall_satisfaction_score.apply(current.overall_satisfaction_score),
            self_care_satisfaction_score: self.self_care_satisfaction_score.apply(current.self_care_satisfaction_score),
            productivity_satisfaction_score: self.productivity_satisfaction_score.apply(current.productivity_satisfaction_score),
            leisure_satisfaction_score: self.leisure_satisfaction_score.apply(current.leisure_satisfaction_score),
            satisfaction_notes: self.satisfaction_notes.apply(current.satisfaction_notes),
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
        .prefix("api/occupational-therapy-assessment/assessment_satisfaction_ratings/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
