#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::occupational_vaccinations::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub occupation: String,
    pub healthcare_worker: String,
    pub hepatitis_b_occupational: Option<i32>,
    pub influenza_occupational: Option<i32>,
    pub varicella: Option<i32>,
    pub bcg_tuberculosis: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO occupational_vaccinations (assessment_id, occupation, \
            healthcare_worker, hepatitis_b_occupational, influenza_occupational, \
            varicella, bcg_tuberculosis) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.occupation)
        .bind(&self.healthcare_worker)
        .bind(self.hepatitis_b_occupational)
        .bind(self.influenza_occupational)
        .bind(self.varicella)
        .bind(self.bcg_tuberculosis)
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
            "UPDATE occupational_vaccinations SET assessment_id = $2, occupation = $3, \
            healthcare_worker = $4, hepatitis_b_occupational = $5, \
            influenza_occupational = $6, varicella = $7, bcg_tuberculosis = $8, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.occupation)
        .bind(&self.healthcare_worker)
        .bind(self.hepatitis_b_occupational)
        .bind(self.influenza_occupational)
        .bind(self.varicella)
        .bind(self.bcg_tuberculosis)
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
    pub occupation: PatchValue<String>,
    #[serde(default)]
    pub healthcare_worker: PatchValue<String>,
    #[serde(default)]
    pub hepatitis_b_occupational: PatchNullable<i32>,
    #[serde(default)]
    pub influenza_occupational: PatchNullable<i32>,
    #[serde(default)]
    pub varicella: PatchNullable<i32>,
    #[serde(default)]
    pub bcg_tuberculosis: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            occupation: self.occupation.apply(current.occupation),
            healthcare_worker: self.healthcare_worker.apply(current.healthcare_worker),
            hepatitis_b_occupational: self.hepatitis_b_occupational.apply(current.hepatitis_b_occupational),
            influenza_occupational: self.influenza_occupational.apply(current.influenza_occupational),
            varicella: self.varicella.apply(current.varicella),
            bcg_tuberculosis: self.bcg_tuberculosis.apply(current.bcg_tuberculosis),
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
        .prefix("api/vaccinations-assessment/occupational_vaccinations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
