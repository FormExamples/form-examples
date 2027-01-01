#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::employers::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub name: String,
    pub industry_sector: String,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: Option<String>,
    pub country_as_iso_3166_1_alpha_2: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub occupational_health_contact_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub occupational_health_contact_email: String,
    #[validate(length(max = TEXT_MAX))]
    pub occupational_health_contact_phone: String,
    #[validate(length(max = TEXT_MAX))]
    pub hr_contact_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub hr_contact_email: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO employers (name, industry_sector, postal_address_as_full_text, \
            country_as_iso_3166_1_alpha_2, postcode, occupational_health_contact_name, \
            occupational_health_contact_email, occupational_health_contact_phone, \
            hr_contact_name, hr_contact_email) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10) RETURNING *",
        )
        .bind(&self.name)
        .bind(&self.industry_sector)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.occupational_health_contact_name)
        .bind(&self.occupational_health_contact_email)
        .bind(&self.occupational_health_contact_phone)
        .bind(&self.hr_contact_name)
        .bind(&self.hr_contact_email)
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
            "UPDATE employers SET name = $2, industry_sector = $3, \
            postal_address_as_full_text = $4, country_as_iso_3166_1_alpha_2 = $5, \
            postcode = $6, occupational_health_contact_name = $7, \
            occupational_health_contact_email = $8, occupational_health_contact_phone = \
            $9, hr_contact_name = $10, hr_contact_email = $11, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($12::timestamptz IS NULL OR updated_at = $12) RETURNING *",
        )
        .bind(id)
        .bind(&self.name)
        .bind(&self.industry_sector)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.occupational_health_contact_name)
        .bind(&self.occupational_health_contact_email)
        .bind(&self.occupational_health_contact_phone)
        .bind(&self.hr_contact_name)
        .bind(&self.hr_contact_email)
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
    pub industry_sector: PatchValue<String>,
    #[serde(default)]
    pub postal_address_as_full_text: PatchNullable<String>,
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_2: PatchNullable<String>,
    #[serde(default)]
    pub postcode: PatchNullable<String>,
    #[serde(default)]
    pub occupational_health_contact_name: PatchValue<String>,
    #[serde(default)]
    pub occupational_health_contact_email: PatchValue<String>,
    #[serde(default)]
    pub occupational_health_contact_phone: PatchValue<String>,
    #[serde(default)]
    pub hr_contact_name: PatchValue<String>,
    #[serde(default)]
    pub hr_contact_email: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            name: self.name.apply(current.name),
            industry_sector: self.industry_sector.apply(current.industry_sector),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            occupational_health_contact_name: self.occupational_health_contact_name.apply(current.occupational_health_contact_name),
            occupational_health_contact_email: self.occupational_health_contact_email.apply(current.occupational_health_contact_email),
            occupational_health_contact_phone: self.occupational_health_contact_phone.apply(current.occupational_health_contact_phone),
            hr_contact_name: self.hr_contact_name.apply(current.hr_contact_name),
            hr_contact_email: self.hr_contact_email.apply(current.hr_contact_email),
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
        .prefix("api/return-to-work/employers/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
