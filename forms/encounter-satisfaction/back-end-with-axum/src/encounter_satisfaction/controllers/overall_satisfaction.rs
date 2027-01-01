#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::overall_satisfactions::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub encounter_satisfaction_id: Uuid,
    pub overall_rating: Option<i32>,
    pub likely_to_recommend: Option<i32>,
    pub likely_to_return: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub comments: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO overall_satisfactions (encounter_satisfaction_id, \
            overall_rating, likely_to_recommend, likely_to_return, comments) VALUES ($1, \
            $2, $3, $4, $5) RETURNING *",
        )
        .bind(self.encounter_satisfaction_id)
        .bind(self.overall_rating)
        .bind(self.likely_to_recommend)
        .bind(self.likely_to_return)
        .bind(&self.comments)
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
            "UPDATE overall_satisfactions SET encounter_satisfaction_id = $2, \
            overall_rating = $3, likely_to_recommend = $4, likely_to_return = $5, \
            comments = $6, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.encounter_satisfaction_id)
        .bind(self.overall_rating)
        .bind(self.likely_to_recommend)
        .bind(self.likely_to_return)
        .bind(&self.comments)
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
    pub encounter_satisfaction_id: PatchValue<Uuid>,
    #[serde(default)]
    pub overall_rating: PatchNullable<i32>,
    #[serde(default)]
    pub likely_to_recommend: PatchNullable<i32>,
    #[serde(default)]
    pub likely_to_return: PatchNullable<i32>,
    #[serde(default)]
    pub comments: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            encounter_satisfaction_id: self.encounter_satisfaction_id.apply(current.encounter_satisfaction_id),
            overall_rating: self.overall_rating.apply(current.overall_rating),
            likely_to_recommend: self.likely_to_recommend.apply(current.likely_to_recommend),
            likely_to_return: self.likely_to_return.apply(current.likely_to_return),
            comments: self.comments.apply(current.comments),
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
        .prefix("api/encounter-satisfaction/overall_satisfactions/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
