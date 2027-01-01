#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::organizations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub name: String,
    pub legal_name: String,
    pub sector: String,
    pub size_band: String,
    pub headcount: Option<i32>,
    pub country: String,
    pub region: String,
    #[validate(length(max = TEXT_MAX))]
    pub website: String,
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO organizations (name, legal_name, sector, size_band, headcount, \
            country, region, website, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) \
            RETURNING *",
        )
        .bind(&self.name)
        .bind(&self.legal_name)
        .bind(&self.sector)
        .bind(&self.size_band)
        .bind(self.headcount)
        .bind(&self.country)
        .bind(&self.region)
        .bind(&self.website)
        .bind(&self.notes)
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
            "UPDATE organizations SET name = $2, legal_name = $3, sector = $4, size_band \
            = $5, headcount = $6, country = $7, region = $8, website = $9, notes = $10, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(&self.name)
        .bind(&self.legal_name)
        .bind(&self.sector)
        .bind(&self.size_band)
        .bind(self.headcount)
        .bind(&self.country)
        .bind(&self.region)
        .bind(&self.website)
        .bind(&self.notes)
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
    pub name: PatchValue<String>,
    #[serde(default)]
    pub legal_name: PatchValue<String>,
    #[serde(default)]
    pub sector: PatchValue<String>,
    #[serde(default)]
    pub size_band: PatchValue<String>,
    #[serde(default)]
    pub headcount: PatchNullable<i32>,
    #[serde(default)]
    pub country: PatchValue<String>,
    #[serde(default)]
    pub region: PatchValue<String>,
    #[serde(default)]
    pub website: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            name: self.name.apply(current.name),
            legal_name: self.legal_name.apply(current.legal_name),
            sector: self.sector.apply(current.sector),
            size_band: self.size_band.apply(current.size_band),
            headcount: self.headcount.apply(current.headcount),
            country: self.country.apply(current.country),
            region: self.region.apply(current.region),
            website: self.website.apply(current.website),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/agile-consulting-scorecard-for-hiring-help/organizations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
