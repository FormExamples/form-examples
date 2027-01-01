//! Supplier module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::suppliers::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Name.
    #[validate(length(max = TEXT_MAX))]
    pub name: String,
    /// Trading name.
    #[validate(length(max = TEXT_MAX))]
    pub trading_name: String,
    /// Company registration number.
    #[validate(length(max = TEXT_MAX))]
    pub company_registration_number: String,
    /// Country of registration as iso 3166 1 alpha 2.
    pub country_of_registration_as_iso_3166_1_alpha_2: Option<String>,
    /// Ico registration number.
    #[validate(length(max = TEXT_MAX))]
    pub ico_registration_number: String,
    /// Website.
    #[validate(length(max = TEXT_MAX))]
    pub website: String,
    /// Postal address as full text.
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: Option<String>,
    /// Postcode.
    #[validate(length(max = TEXT_MAX))]
    pub postcode: Option<String>,
    /// Contact name.
    #[validate(length(max = TEXT_MAX))]
    pub contact_name: String,
    /// Contact email.
    #[validate(length(max = TEXT_MAX))]
    pub contact_email: Option<String>,
    /// Contact phone.
    #[validate(length(max = TEXT_MAX))]
    pub contact_phone: Option<String>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO suppliers (name, trading_name, company_registration_number, \
            country_of_registration_as_iso_3166_1_alpha_2, ico_registration_number, \
            website, postal_address_as_full_text, postcode, contact_name, contact_email, \
            contact_phone) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) \
            RETURNING *",
        )
        .bind(&self.name)
        .bind(&self.trading_name)
        .bind(&self.company_registration_number)
        .bind(&self.country_of_registration_as_iso_3166_1_alpha_2)
        .bind(&self.ico_registration_number)
        .bind(&self.website)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.postcode)
        .bind(&self.contact_name)
        .bind(&self.contact_email)
        .bind(&self.contact_phone)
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
            "UPDATE suppliers SET name = $2, trading_name = $3, \
            company_registration_number = $4, \
            country_of_registration_as_iso_3166_1_alpha_2 = $5, ico_registration_number \
            = $6, website = $7, postal_address_as_full_text = $8, postcode = $9, \
            contact_name = $10, contact_email = $11, contact_phone = $12, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(&self.name)
        .bind(&self.trading_name)
        .bind(&self.company_registration_number)
        .bind(&self.country_of_registration_as_iso_3166_1_alpha_2)
        .bind(&self.ico_registration_number)
        .bind(&self.website)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.postcode)
        .bind(&self.contact_name)
        .bind(&self.contact_email)
        .bind(&self.contact_phone)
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
    pub trading_name: PatchValue<String>,
    #[serde(default)]
    pub company_registration_number: PatchValue<String>,
    #[serde(default)]
    pub country_of_registration_as_iso_3166_1_alpha_2: PatchNullable<String>,
    #[serde(default)]
    pub ico_registration_number: PatchValue<String>,
    #[serde(default)]
    pub website: PatchValue<String>,
    #[serde(default)]
    pub postal_address_as_full_text: PatchNullable<String>,
    #[serde(default)]
    pub postcode: PatchNullable<String>,
    #[serde(default)]
    pub contact_name: PatchValue<String>,
    #[serde(default)]
    pub contact_email: PatchNullable<String>,
    #[serde(default)]
    pub contact_phone: PatchNullable<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            name: self.name.apply(current.name),
            trading_name: self.trading_name.apply(current.trading_name),
            company_registration_number: self.company_registration_number.apply(current.company_registration_number),
            country_of_registration_as_iso_3166_1_alpha_2: self.country_of_registration_as_iso_3166_1_alpha_2.apply(current.country_of_registration_as_iso_3166_1_alpha_2),
            ico_registration_number: self.ico_registration_number.apply(current.ico_registration_number),
            website: self.website.apply(current.website),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            postcode: self.postcode.apply(current.postcode),
            contact_name: self.contact_name.apply(current.contact_name),
            contact_email: self.contact_email.apply(current.contact_email),
            contact_phone: self.contact_phone.apply(current.contact_phone),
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

/// Update.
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
        .prefix("api/uk-nhs-digital-technology-assessment-criteria/suppliers/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
