#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::outpatient_outcome_prom_eq5d5ls::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub outpatient_outcome_id: Uuid,
    #[serde(default)]
    pub before_mobility: Option<i32>,
    #[serde(default)]
    pub before_self_care: Option<i32>,
    #[serde(default)]
    pub before_usual_activities: Option<i32>,
    #[serde(default)]
    pub before_pain_discomfort: Option<i32>,
    #[serde(default)]
    pub before_anxiety_depression: Option<i32>,
    #[serde(default)]
    pub before_vas: Option<i32>,
    #[serde(default)]
    pub after_mobility: Option<i32>,
    #[serde(default)]
    pub after_self_care: Option<i32>,
    #[serde(default)]
    pub after_usual_activities: Option<i32>,
    #[serde(default)]
    pub after_pain_discomfort: Option<i32>,
    #[serde(default)]
    pub after_anxiety_depression: Option<i32>,
    #[serde(default)]
    pub after_vas: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO outpatient_outcome_prom_eq5d5ls (outpatient_outcome_id, \
            before_mobility, before_self_care, before_usual_activities, \
            before_pain_discomfort, before_anxiety_depression, before_vas, \
            after_mobility, after_self_care, after_usual_activities, \
            after_pain_discomfort, after_anxiety_depression, after_vas) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.outpatient_outcome_id)
        .bind(self.before_mobility)
        .bind(self.before_self_care)
        .bind(self.before_usual_activities)
        .bind(self.before_pain_discomfort)
        .bind(self.before_anxiety_depression)
        .bind(self.before_vas)
        .bind(self.after_mobility)
        .bind(self.after_self_care)
        .bind(self.after_usual_activities)
        .bind(self.after_pain_discomfort)
        .bind(self.after_anxiety_depression)
        .bind(self.after_vas)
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
            "UPDATE outpatient_outcome_prom_eq5d5ls SET outpatient_outcome_id = $2, \
            before_mobility = $3, before_self_care = $4, before_usual_activities = $5, \
            before_pain_discomfort = $6, before_anxiety_depression = $7, before_vas = \
            $8, after_mobility = $9, after_self_care = $10, after_usual_activities = \
            $11, after_pain_discomfort = $12, after_anxiety_depression = $13, after_vas \
            = $14, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.outpatient_outcome_id)
        .bind(self.before_mobility)
        .bind(self.before_self_care)
        .bind(self.before_usual_activities)
        .bind(self.before_pain_discomfort)
        .bind(self.before_anxiety_depression)
        .bind(self.before_vas)
        .bind(self.after_mobility)
        .bind(self.after_self_care)
        .bind(self.after_usual_activities)
        .bind(self.after_pain_discomfort)
        .bind(self.after_anxiety_depression)
        .bind(self.after_vas)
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
    pub outpatient_outcome_id: PatchValue<Uuid>,
    #[serde(default)]
    pub before_mobility: PatchNullable<i32>,
    #[serde(default)]
    pub before_self_care: PatchNullable<i32>,
    #[serde(default)]
    pub before_usual_activities: PatchNullable<i32>,
    #[serde(default)]
    pub before_pain_discomfort: PatchNullable<i32>,
    #[serde(default)]
    pub before_anxiety_depression: PatchNullable<i32>,
    #[serde(default)]
    pub before_vas: PatchNullable<i32>,
    #[serde(default)]
    pub after_mobility: PatchNullable<i32>,
    #[serde(default)]
    pub after_self_care: PatchNullable<i32>,
    #[serde(default)]
    pub after_usual_activities: PatchNullable<i32>,
    #[serde(default)]
    pub after_pain_discomfort: PatchNullable<i32>,
    #[serde(default)]
    pub after_anxiety_depression: PatchNullable<i32>,
    #[serde(default)]
    pub after_vas: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            outpatient_outcome_id: self.outpatient_outcome_id.apply(current.outpatient_outcome_id),
            before_mobility: self.before_mobility.apply(current.before_mobility),
            before_self_care: self.before_self_care.apply(current.before_self_care),
            before_usual_activities: self.before_usual_activities.apply(current.before_usual_activities),
            before_pain_discomfort: self.before_pain_discomfort.apply(current.before_pain_discomfort),
            before_anxiety_depression: self.before_anxiety_depression.apply(current.before_anxiety_depression),
            before_vas: self.before_vas.apply(current.before_vas),
            after_mobility: self.after_mobility.apply(current.after_mobility),
            after_self_care: self.after_self_care.apply(current.after_self_care),
            after_usual_activities: self.after_usual_activities.apply(current.after_usual_activities),
            after_pain_discomfort: self.after_pain_discomfort.apply(current.after_pain_discomfort),
            after_anxiety_depression: self.after_anxiety_depression.apply(current.after_anxiety_depression),
            after_vas: self.after_vas.apply(current.after_vas),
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
        .prefix("api/outpatient-outcome/outpatient_outcome_prom_eq5d5ls/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
