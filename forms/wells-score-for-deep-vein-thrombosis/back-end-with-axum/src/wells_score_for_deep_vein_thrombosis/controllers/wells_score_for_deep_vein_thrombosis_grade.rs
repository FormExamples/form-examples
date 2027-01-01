#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::wells_score_for_deep_vein_thrombosis_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub wells_score: Option<i32>,
    pub two_level_band: String,
    pub three_level_band: String,
    #[validate(length(max = TEXT_MAX))]
    pub recommended_pathway: String,
    pub graded_at: DateTimeWithTimeZone,
    pub wells_score_for_deep_vein_thrombosis_id: Uuid,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO wells_score_for_deep_vein_thrombosis_grades (wells_score, \
            two_level_band, three_level_band, recommended_pathway, graded_at, \
            wells_score_for_deep_vein_thrombosis_id, provisional, missing_items) VALUES \
            ($1, $2, $3, $4, $5, $6, COALESCE($7, FALSE), COALESCE($8, '[]')) RETURNING \
            *",
        )
        .bind(self.wells_score)
        .bind(&self.two_level_band)
        .bind(&self.three_level_band)
        .bind(&self.recommended_pathway)
        .bind(self.graded_at)
        .bind(self.wells_score_for_deep_vein_thrombosis_id)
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
            "UPDATE wells_score_for_deep_vein_thrombosis_grades SET wells_score = $2, \
            two_level_band = $3, three_level_band = $4, recommended_pathway = $5, \
            graded_at = $6, wells_score_for_deep_vein_thrombosis_id = $7, provisional = \
            COALESCE($8, provisional), missing_items = COALESCE($9, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.wells_score)
        .bind(&self.two_level_band)
        .bind(&self.three_level_band)
        .bind(&self.recommended_pathway)
        .bind(self.graded_at)
        .bind(self.wells_score_for_deep_vein_thrombosis_id)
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
    pub wells_score: PatchNullable<i32>,
    #[serde(default)]
    pub two_level_band: PatchValue<String>,
    #[serde(default)]
    pub three_level_band: PatchValue<String>,
    #[serde(default)]
    pub recommended_pathway: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub wells_score_for_deep_vein_thrombosis_id: PatchValue<Uuid>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            wells_score: self.wells_score.apply(current.wells_score),
            two_level_band: self.two_level_band.apply(current.two_level_band),
            three_level_band: self.three_level_band.apply(current.three_level_band),
            recommended_pathway: self.recommended_pathway.apply(current.recommended_pathway),
            graded_at: self.graded_at.apply(current.graded_at),
            wells_score_for_deep_vein_thrombosis_id: self.wells_score_for_deep_vein_thrombosis_id.apply(current.wells_score_for_deep_vein_thrombosis_id),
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
        .prefix("api/wells-score-for-deep-vein-thrombosis/wells_score_for_deep_vein_thrombosis_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
