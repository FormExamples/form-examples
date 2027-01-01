#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::travel_vaccinations::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub travel_planned: String,
    pub travel_destination: String,
    pub hepatitis_a: Option<i32>,
    pub hepatitis_b: Option<i32>,
    pub typhoid: Option<i32>,
    pub yellow_fever: Option<i32>,
    pub rabies: Option<i32>,
    pub japanese_encephalitis: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO travel_vaccinations (assessment_id, travel_planned, \
            travel_destination, hepatitis_a, hepatitis_b, typhoid, yellow_fever, rabies, \
            japanese_encephalitis) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING \
            *",
        )
        .bind(self.assessment_id)
        .bind(&self.travel_planned)
        .bind(&self.travel_destination)
        .bind(self.hepatitis_a)
        .bind(self.hepatitis_b)
        .bind(self.typhoid)
        .bind(self.yellow_fever)
        .bind(self.rabies)
        .bind(self.japanese_encephalitis)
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
            "UPDATE travel_vaccinations SET assessment_id = $2, travel_planned = $3, \
            travel_destination = $4, hepatitis_a = $5, hepatitis_b = $6, typhoid = $7, \
            yellow_fever = $8, rabies = $9, japanese_encephalitis = $10, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.travel_planned)
        .bind(&self.travel_destination)
        .bind(self.hepatitis_a)
        .bind(self.hepatitis_b)
        .bind(self.typhoid)
        .bind(self.yellow_fever)
        .bind(self.rabies)
        .bind(self.japanese_encephalitis)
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
    pub travel_planned: PatchValue<String>,
    #[serde(default)]
    pub travel_destination: PatchValue<String>,
    #[serde(default)]
    pub hepatitis_a: PatchNullable<i32>,
    #[serde(default)]
    pub hepatitis_b: PatchNullable<i32>,
    #[serde(default)]
    pub typhoid: PatchNullable<i32>,
    #[serde(default)]
    pub yellow_fever: PatchNullable<i32>,
    #[serde(default)]
    pub rabies: PatchNullable<i32>,
    #[serde(default)]
    pub japanese_encephalitis: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            travel_planned: self.travel_planned.apply(current.travel_planned),
            travel_destination: self.travel_destination.apply(current.travel_destination),
            hepatitis_a: self.hepatitis_a.apply(current.hepatitis_a),
            hepatitis_b: self.hepatitis_b.apply(current.hepatitis_b),
            typhoid: self.typhoid.apply(current.typhoid),
            yellow_fever: self.yellow_fever.apply(current.yellow_fever),
            rabies: self.rabies.apply(current.rabies),
            japanese_encephalitis: self.japanese_encephalitis.apply(current.japanese_encephalitis),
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
        .prefix("api/vaccinations-assessment/travel_vaccinations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
