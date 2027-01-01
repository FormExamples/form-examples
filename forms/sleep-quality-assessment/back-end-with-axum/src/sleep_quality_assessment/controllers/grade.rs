#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub psqi_global_score: Option<i32>,
    pub psqi_component1_subjective_quality: Option<i32>,
    pub psqi_component2_sleep_latency: Option<i32>,
    pub psqi_component3_sleep_duration: Option<i32>,
    pub psqi_component4_sleep_efficiency: Option<i32>,
    pub psqi_component5_sleep_disturbances: Option<i32>,
    pub psqi_component6_sleep_medication: Option<i32>,
    pub psqi_component7_daytime_dysfunction: Option<i32>,
    pub sleep_quality_category: String,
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
            "INSERT INTO grades (assessment_id, psqi_global_score, \
            psqi_component1_subjective_quality, psqi_component2_sleep_latency, \
            psqi_component3_sleep_duration, psqi_component4_sleep_efficiency, \
            psqi_component5_sleep_disturbances, psqi_component6_sleep_medication, \
            psqi_component7_daytime_dysfunction, sleep_quality_category, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, COALESCE($12, FALSE), COALESCE($13, '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.psqi_global_score)
        .bind(self.psqi_component1_subjective_quality)
        .bind(self.psqi_component2_sleep_latency)
        .bind(self.psqi_component3_sleep_duration)
        .bind(self.psqi_component4_sleep_efficiency)
        .bind(self.psqi_component5_sleep_disturbances)
        .bind(self.psqi_component6_sleep_medication)
        .bind(self.psqi_component7_daytime_dysfunction)
        .bind(&self.sleep_quality_category)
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
            "UPDATE grades SET assessment_id = $2, psqi_global_score = $3, \
            psqi_component1_subjective_quality = $4, psqi_component2_sleep_latency = $5, \
            psqi_component3_sleep_duration = $6, psqi_component4_sleep_efficiency = $7, \
            psqi_component5_sleep_disturbances = $8, psqi_component6_sleep_medication = \
            $9, psqi_component7_daytime_dysfunction = $10, sleep_quality_category = $11, \
            graded_at = $12, provisional = COALESCE($13, provisional), missing_items = \
            COALESCE($14, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.psqi_global_score)
        .bind(self.psqi_component1_subjective_quality)
        .bind(self.psqi_component2_sleep_latency)
        .bind(self.psqi_component3_sleep_duration)
        .bind(self.psqi_component4_sleep_efficiency)
        .bind(self.psqi_component5_sleep_disturbances)
        .bind(self.psqi_component6_sleep_medication)
        .bind(self.psqi_component7_daytime_dysfunction)
        .bind(&self.sleep_quality_category)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub psqi_global_score: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component1_subjective_quality: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component2_sleep_latency: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component3_sleep_duration: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component4_sleep_efficiency: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component5_sleep_disturbances: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component6_sleep_medication: PatchNullable<i32>,
    #[serde(default)]
    pub psqi_component7_daytime_dysfunction: PatchNullable<i32>,
    #[serde(default)]
    pub sleep_quality_category: PatchValue<String>,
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
            psqi_global_score: self.psqi_global_score.apply(current.psqi_global_score),
            psqi_component1_subjective_quality: self.psqi_component1_subjective_quality.apply(current.psqi_component1_subjective_quality),
            psqi_component2_sleep_latency: self.psqi_component2_sleep_latency.apply(current.psqi_component2_sleep_latency),
            psqi_component3_sleep_duration: self.psqi_component3_sleep_duration.apply(current.psqi_component3_sleep_duration),
            psqi_component4_sleep_efficiency: self.psqi_component4_sleep_efficiency.apply(current.psqi_component4_sleep_efficiency),
            psqi_component5_sleep_disturbances: self.psqi_component5_sleep_disturbances.apply(current.psqi_component5_sleep_disturbances),
            psqi_component6_sleep_medication: self.psqi_component6_sleep_medication.apply(current.psqi_component6_sleep_medication),
            psqi_component7_daytime_dysfunction: self.psqi_component7_daytime_dysfunction.apply(current.psqi_component7_daytime_dysfunction),
            sleep_quality_category: self.sleep_quality_category.apply(current.sleep_quality_category),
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
        .prefix("api/sleep-quality-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
