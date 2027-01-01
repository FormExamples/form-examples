#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::columbia_suicide_severity_rating_scale_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub columbia_suicide_severity_rating_scale_id: Uuid,
    pub ideation_level: Option<i32>,
    pub any_behaviour: String,
    pub recent_behaviour: String,
    pub risk_tier: String,
    #[validate(length(max = TEXT_MAX))]
    pub positive_features: String,
    #[validate(length(max = TEXT_MAX))]
    pub management_recommendation: String,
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
            "INSERT INTO columbia_suicide_severity_rating_scale_grades \
            (columbia_suicide_severity_rating_scale_id, ideation_level, any_behaviour, \
            recent_behaviour, risk_tier, positive_features, management_recommendation, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, COALESCE($9, FALSE), COALESCE($10, '[]')) RETURNING *",
        )
        .bind(self.columbia_suicide_severity_rating_scale_id)
        .bind(self.ideation_level)
        .bind(&self.any_behaviour)
        .bind(&self.recent_behaviour)
        .bind(&self.risk_tier)
        .bind(&self.positive_features)
        .bind(&self.management_recommendation)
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
            "UPDATE columbia_suicide_severity_rating_scale_grades SET \
            columbia_suicide_severity_rating_scale_id = $2, ideation_level = $3, \
            any_behaviour = $4, recent_behaviour = $5, risk_tier = $6, positive_features \
            = $7, management_recommendation = $8, graded_at = $9, provisional = \
            COALESCE($10, provisional), missing_items = COALESCE($11, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(self.columbia_suicide_severity_rating_scale_id)
        .bind(self.ideation_level)
        .bind(&self.any_behaviour)
        .bind(&self.recent_behaviour)
        .bind(&self.risk_tier)
        .bind(&self.positive_features)
        .bind(&self.management_recommendation)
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
    pub columbia_suicide_severity_rating_scale_id: PatchValue<Uuid>,
    #[serde(default)]
    pub ideation_level: PatchNullable<i32>,
    #[serde(default)]
    pub any_behaviour: PatchValue<String>,
    #[serde(default)]
    pub recent_behaviour: PatchValue<String>,
    #[serde(default)]
    pub risk_tier: PatchValue<String>,
    #[serde(default)]
    pub positive_features: PatchValue<String>,
    #[serde(default)]
    pub management_recommendation: PatchValue<String>,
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
            columbia_suicide_severity_rating_scale_id: self.columbia_suicide_severity_rating_scale_id.apply(current.columbia_suicide_severity_rating_scale_id),
            ideation_level: self.ideation_level.apply(current.ideation_level),
            any_behaviour: self.any_behaviour.apply(current.any_behaviour),
            recent_behaviour: self.recent_behaviour.apply(current.recent_behaviour),
            risk_tier: self.risk_tier.apply(current.risk_tier),
            positive_features: self.positive_features.apply(current.positive_features),
            management_recommendation: self.management_recommendation.apply(current.management_recommendation),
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
        .prefix("api/columbia-suicide-severity-rating-scale/columbia_suicide_severity_rating_scale_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
