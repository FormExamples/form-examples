#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::centers::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    #[validate(length(max = TEXT_MAX))]
    pub name: String,
    pub who_designation_reference: String,
    pub national_authority_reference: String,
    #[validate(length(max = TEXT_MAX))]
    pub email: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub phone: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: Option<String>,
    pub country_as_iso_3166_1_alpha_2: Option<String>,
    pub country_as_iso_3166_1_alpha_3: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub uniform_stamp_image_data_url: String,
    #[validate(length(max = TEXT_MAX))]
    pub authorised_diseases: String,
    #[validate(custom(function = "plausible_date"))]
    pub designation_valid_from: Option<Date>,
    #[validate(custom(function = "plausible_date"))]
    pub designation_valid_until: Option<Date>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO centers (name, who_designation_reference, \
            national_authority_reference, email, phone, postal_address_as_full_text, \
            country_as_iso_3166_1_alpha_2, country_as_iso_3166_1_alpha_3, postcode, \
            uniform_stamp_image_data_url, authorised_diseases, designation_valid_from, \
            designation_valid_until) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, $13) RETURNING *",
        )
        .bind(&self.name)
        .bind(&self.who_designation_reference)
        .bind(&self.national_authority_reference)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.country_as_iso_3166_1_alpha_3)
        .bind(&self.postcode)
        .bind(&self.uniform_stamp_image_data_url)
        .bind(&self.authorised_diseases)
        .bind(self.designation_valid_from)
        .bind(self.designation_valid_until)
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
            "UPDATE centers SET name = $2, who_designation_reference = $3, \
            national_authority_reference = $4, email = $5, phone = $6, \
            postal_address_as_full_text = $7, country_as_iso_3166_1_alpha_2 = $8, \
            country_as_iso_3166_1_alpha_3 = $9, postcode = $10, \
            uniform_stamp_image_data_url = $11, authorised_diseases = $12, \
            designation_valid_from = $13, designation_valid_until = $14, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(&self.name)
        .bind(&self.who_designation_reference)
        .bind(&self.national_authority_reference)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.country_as_iso_3166_1_alpha_3)
        .bind(&self.postcode)
        .bind(&self.uniform_stamp_image_data_url)
        .bind(&self.authorised_diseases)
        .bind(self.designation_valid_from)
        .bind(self.designation_valid_until)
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
    pub who_designation_reference: PatchValue<String>,
    #[serde(default)]
    pub national_authority_reference: PatchValue<String>,
    #[serde(default)]
    pub email: PatchNullable<String>,
    #[serde(default)]
    pub phone: PatchNullable<String>,
    #[serde(default)]
    pub postal_address_as_full_text: PatchNullable<String>,
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_2: PatchNullable<String>,
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_3: PatchNullable<String>,
    #[serde(default)]
    pub postcode: PatchNullable<String>,
    #[serde(default)]
    pub uniform_stamp_image_data_url: PatchValue<String>,
    #[serde(default)]
    pub authorised_diseases: PatchValue<String>,
    #[serde(default)]
    pub designation_valid_from: PatchNullable<Date>,
    #[serde(default)]
    pub designation_valid_until: PatchNullable<Date>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            name: self.name.apply(current.name),
            who_designation_reference: self.who_designation_reference.apply(current.who_designation_reference),
            national_authority_reference: self.national_authority_reference.apply(current.national_authority_reference),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            country_as_iso_3166_1_alpha_3: self.country_as_iso_3166_1_alpha_3.apply(current.country_as_iso_3166_1_alpha_3),
            postcode: self.postcode.apply(current.postcode),
            uniform_stamp_image_data_url: self.uniform_stamp_image_data_url.apply(current.uniform_stamp_image_data_url),
            authorised_diseases: self.authorised_diseases.apply(current.authorised_diseases),
            designation_valid_from: self.designation_valid_from.apply(current.designation_valid_from),
            designation_valid_until: self.designation_valid_until.apply(current.designation_valid_until),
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
        .prefix("api/international-certificate-of-vaccination-or-prophylaxis/centers/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
