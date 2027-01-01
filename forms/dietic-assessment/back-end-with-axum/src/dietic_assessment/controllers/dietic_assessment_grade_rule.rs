#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::dietic_assessment_grade_rules::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub dietic_assessment_grade_id: Uuid,
    pub rule_id: String,
    pub instrument: String,
    pub component: String,
    pub score: Option<i32>,
    pub band: String,
    pub category: String,
    pub description: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO dietic_assessment_grade_rules (dietic_assessment_grade_id, \
            rule_id, instrument, component, score, band, category, description) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.dietic_assessment_grade_id)
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(&self.component)
        .bind(self.score)
        .bind(&self.band)
        .bind(&self.category)
        .bind(&self.description)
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
            "UPDATE dietic_assessment_grade_rules SET dietic_assessment_grade_id = $2, \
            rule_id = $3, instrument = $4, component = $5, score = $6, band = $7, \
            category = $8, description = $9, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.dietic_assessment_grade_id)
        .bind(&self.rule_id)
        .bind(&self.instrument)
        .bind(&self.component)
        .bind(self.score)
        .bind(&self.band)
        .bind(&self.category)
        .bind(&self.description)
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
    pub dietic_assessment_grade_id: PatchValue<Uuid>,
    #[serde(default)]
    pub rule_id: PatchValue<String>,
    #[serde(default)]
    pub instrument: PatchValue<String>,
    #[serde(default)]
    pub component: PatchValue<String>,
    #[serde(default)]
    pub score: PatchNullable<i32>,
    #[serde(default)]
    pub band: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            dietic_assessment_grade_id: self.dietic_assessment_grade_id.apply(current.dietic_assessment_grade_id),
            rule_id: self.rule_id.apply(current.rule_id),
            instrument: self.instrument.apply(current.instrument),
            component: self.component.apply(current.component),
            score: self.score.apply(current.score),
            band: self.band.apply(current.band),
            category: self.category.apply(current.category),
            description: self.description.apply(current.description),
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
        .prefix("api/dietic-assessment/dietic_assessment_grade_rules/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
