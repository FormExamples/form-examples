//! Assessment anaphylaxis history module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::assessment_anaphylaxis_histories::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Assessment id.
    pub assessment_id: Uuid,
    /// Has anaphylaxis history.
    pub has_anaphylaxis_history: String,
    /// Number of episodes.
    pub number_of_episodes: Option<i32>,
    /// Adrenaline auto injector prescribed.
    pub adrenaline_auto_injector_prescribed: String,
    /// Action plan in place.
    pub action_plan_in_place: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO assessment_anaphylaxis_histories (assessment_id, \
            has_anaphylaxis_history, number_of_episodes, \
            adrenaline_auto_injector_prescribed, action_plan_in_place) VALUES ($1, $2, \
            $3, $4, $5) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.has_anaphylaxis_history)
        .bind(self.number_of_episodes)
        .bind(&self.adrenaline_auto_injector_prescribed)
        .bind(&self.action_plan_in_place)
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
            "UPDATE assessment_anaphylaxis_histories SET assessment_id = $2, \
            has_anaphylaxis_history = $3, number_of_episodes = $4, \
            adrenaline_auto_injector_prescribed = $5, action_plan_in_place = $6, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.has_anaphylaxis_history)
        .bind(self.number_of_episodes)
        .bind(&self.adrenaline_auto_injector_prescribed)
        .bind(&self.action_plan_in_place)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub has_anaphylaxis_history: PatchValue<String>,
    #[serde(default)]
    pub number_of_episodes: PatchNullable<i32>,
    #[serde(default)]
    pub adrenaline_auto_injector_prescribed: PatchValue<String>,
    #[serde(default)]
    pub action_plan_in_place: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            has_anaphylaxis_history: self.has_anaphylaxis_history.apply(current.has_anaphylaxis_history),
            number_of_episodes: self.number_of_episodes.apply(current.number_of_episodes),
            adrenaline_auto_injector_prescribed: self.adrenaline_auto_injector_prescribed.apply(current.adrenaline_auto_injector_prescribed),
            action_plan_in_place: self.action_plan_in_place.apply(current.action_plan_in_place),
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

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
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
        .prefix("api/allergy-assessment/assessment_anaphylaxis_histories/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
