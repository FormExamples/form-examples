#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::staff_professionalisms::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub encounter_satisfaction_id: Uuid,
    pub reception_courtesy: Option<i32>,
    pub nursing_courtesy: Option<i32>,
    pub respect_shown: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO staff_professionalisms (encounter_satisfaction_id, \
            reception_courtesy, nursing_courtesy, respect_shown) VALUES ($1, $2, $3, $4) \
            RETURNING *",
        )
        .bind(self.encounter_satisfaction_id)
        .bind(self.reception_courtesy)
        .bind(self.nursing_courtesy)
        .bind(self.respect_shown)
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
            "UPDATE staff_professionalisms SET encounter_satisfaction_id = $2, \
            reception_courtesy = $3, nursing_courtesy = $4, respect_shown = $5, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($6::timestamptz IS NULL OR updated_at = $6) RETURNING *",
        )
        .bind(id)
        .bind(self.encounter_satisfaction_id)
        .bind(self.reception_courtesy)
        .bind(self.nursing_courtesy)
        .bind(self.respect_shown)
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
    pub encounter_satisfaction_id: PatchValue<Uuid>,
    #[serde(default)]
    pub reception_courtesy: PatchNullable<i32>,
    #[serde(default)]
    pub nursing_courtesy: PatchNullable<i32>,
    #[serde(default)]
    pub respect_shown: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            encounter_satisfaction_id: self.encounter_satisfaction_id.apply(current.encounter_satisfaction_id),
            reception_courtesy: self.reception_courtesy.apply(current.reception_courtesy),
            nursing_courtesy: self.nursing_courtesy.apply(current.nursing_courtesy),
            respect_shown: self.respect_shown.apply(current.respect_shown),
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
        .prefix("api/encounter-satisfaction/staff_professionalisms/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
