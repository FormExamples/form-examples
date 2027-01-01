#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::administration_records::Model;
use crate::support::validation::{plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub vaccine_name: String,
    pub batch_number: String,
    #[validate(custom(function = "plausible_date"))]
    pub expiry_date: Option<Date>,
    pub administration_site: String,
    pub administration_route: String,
    pub dose_number: String,
    pub administered_by: String,
    #[validate(custom(function = "plausible_date"))]
    pub administration_date: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO administration_records (assessment_id, vaccine_name, \
            batch_number, expiry_date, administration_site, administration_route, \
            dose_number, administered_by, administration_date) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.vaccine_name)
        .bind(&self.batch_number)
        .bind(self.expiry_date)
        .bind(&self.administration_site)
        .bind(&self.administration_route)
        .bind(&self.dose_number)
        .bind(&self.administered_by)
        .bind(self.administration_date)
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
            "UPDATE administration_records SET assessment_id = $2, vaccine_name = $3, \
            batch_number = $4, expiry_date = $5, administration_site = $6, \
            administration_route = $7, dose_number = $8, administered_by = $9, \
            administration_date = $10, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.vaccine_name)
        .bind(&self.batch_number)
        .bind(self.expiry_date)
        .bind(&self.administration_site)
        .bind(&self.administration_route)
        .bind(&self.dose_number)
        .bind(&self.administered_by)
        .bind(self.administration_date)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub vaccine_name: PatchValue<String>,
    #[serde(default)]
    pub batch_number: PatchValue<String>,
    #[serde(default)]
    pub expiry_date: PatchNullable<Date>,
    #[serde(default)]
    pub administration_site: PatchValue<String>,
    #[serde(default)]
    pub administration_route: PatchValue<String>,
    #[serde(default)]
    pub dose_number: PatchValue<String>,
    #[serde(default)]
    pub administered_by: PatchValue<String>,
    #[serde(default)]
    pub administration_date: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            vaccine_name: self.vaccine_name.apply(current.vaccine_name),
            batch_number: self.batch_number.apply(current.batch_number),
            expiry_date: self.expiry_date.apply(current.expiry_date),
            administration_site: self.administration_site.apply(current.administration_site),
            administration_route: self.administration_route.apply(current.administration_route),
            dose_number: self.dose_number.apply(current.dose_number),
            administered_by: self.administered_by.apply(current.administered_by),
            administration_date: self.administration_date.apply(current.administration_date),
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
        .prefix("api/vaccinations-assessment/administration_records/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
