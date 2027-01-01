#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::anaesthetic_record_drug_administrations::Model;
use crate::support::validation::{unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub anaesthetic_record_id: Uuid,
    pub drug_name: String,
    #[validate(range(min = -9999999.999, max = 9999999.999))]
    pub dose: Option<f64>,
    pub dose_unit: String,
    pub route: String,
    pub category: String,
    pub administered_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO anaesthetic_record_drug_administrations (anaesthetic_record_id, \
            drug_name, dose, dose_unit, route, category, administered_at) VALUES ($1, \
            $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.anaesthetic_record_id)
        .bind(&self.drug_name)
        .bind(self.dose)
        .bind(&self.dose_unit)
        .bind(&self.route)
        .bind(&self.category)
        .bind(self.administered_at)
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
            "UPDATE anaesthetic_record_drug_administrations SET anaesthetic_record_id = \
            $2, drug_name = $3, dose = $4, dose_unit = $5, route = $6, category = $7, \
            administered_at = $8, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.anaesthetic_record_id)
        .bind(&self.drug_name)
        .bind(self.dose)
        .bind(&self.dose_unit)
        .bind(&self.route)
        .bind(&self.category)
        .bind(self.administered_at)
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
    pub anaesthetic_record_id: PatchValue<Uuid>,
    #[serde(default)]
    pub drug_name: PatchValue<String>,
    #[serde(default)]
    pub dose: PatchNullable<f64>,
    #[serde(default)]
    pub dose_unit: PatchValue<String>,
    #[serde(default)]
    pub route: PatchValue<String>,
    #[serde(default)]
    pub category: PatchValue<String>,
    #[serde(default)]
    pub administered_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            anaesthetic_record_id: self.anaesthetic_record_id.apply(current.anaesthetic_record_id),
            drug_name: self.drug_name.apply(current.drug_name),
            dose: self.dose.apply(current.dose),
            dose_unit: self.dose_unit.apply(current.dose_unit),
            route: self.route.apply(current.route),
            category: self.category.apply(current.category),
            administered_at: self.administered_at.apply(current.administered_at),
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
        .prefix("api/anaesthetic-record/anaesthetic_record_drug_administrations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
