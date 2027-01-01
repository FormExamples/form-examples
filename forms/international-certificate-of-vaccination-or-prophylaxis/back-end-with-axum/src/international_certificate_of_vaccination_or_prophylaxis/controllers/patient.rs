#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::patients::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub family_name: String,
    pub given_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Option<Date>,
    pub sex: String,
    pub nationality_as_iso_3166_1_alpha_3: String,
    pub travel_document_kind: String,
    pub travel_document_number: String,
    pub travel_document_issuer_as_iso_3166_1_alpha_3: String,
    #[validate(length(max = TEXT_MAX))]
    pub email: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub phone: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: Option<String>,
    pub country_as_iso_3166_1_alpha_2: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: Option<String>,
    pub consented_to_data_sharing: String,
    #[validate(length(max = TEXT_MAX))]
    pub signature_image_data_url: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patients (family_name, given_name, birth_date, sex, \
            nationality_as_iso_3166_1_alpha_3, travel_document_kind, \
            travel_document_number, travel_document_issuer_as_iso_3166_1_alpha_3, email, \
            phone, postal_address_as_full_text, country_as_iso_3166_1_alpha_2, postcode, \
            consented_to_data_sharing, signature_image_data_url) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.family_name)
        .bind(&self.given_name)
        .bind(self.birth_date)
        .bind(&self.sex)
        .bind(&self.nationality_as_iso_3166_1_alpha_3)
        .bind(&self.travel_document_kind)
        .bind(&self.travel_document_number)
        .bind(&self.travel_document_issuer_as_iso_3166_1_alpha_3)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.consented_to_data_sharing)
        .bind(&self.signature_image_data_url)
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
            "UPDATE patients SET family_name = $2, given_name = $3, birth_date = $4, sex = \
            $5, nationality_as_iso_3166_1_alpha_3 = $6, travel_document_kind = $7, \
            travel_document_number = $8, travel_document_issuer_as_iso_3166_1_alpha_3 = \
            $9, email = $10, phone = $11, postal_address_as_full_text = $12, \
            country_as_iso_3166_1_alpha_2 = $13, postcode = $14, \
            consented_to_data_sharing = $15, signature_image_data_url = $16, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.family_name)
        .bind(&self.given_name)
        .bind(self.birth_date)
        .bind(&self.sex)
        .bind(&self.nationality_as_iso_3166_1_alpha_3)
        .bind(&self.travel_document_kind)
        .bind(&self.travel_document_number)
        .bind(&self.travel_document_issuer_as_iso_3166_1_alpha_3)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.consented_to_data_sharing)
        .bind(&self.signature_image_data_url)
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
    pub family_name: PatchValue<String>,
    #[serde(default)]
    pub given_name: PatchValue<String>,
    #[serde(default)]
    pub birth_date: PatchNullable<Date>,
    #[serde(default)]
    pub sex: PatchValue<String>,
    #[serde(default)]
    pub nationality_as_iso_3166_1_alpha_3: PatchValue<String>,
    #[serde(default)]
    pub travel_document_kind: PatchValue<String>,
    #[serde(default)]
    pub travel_document_number: PatchValue<String>,
    #[serde(default)]
    pub travel_document_issuer_as_iso_3166_1_alpha_3: PatchValue<String>,
    #[serde(default)]
    pub email: PatchNullable<String>,
    #[serde(default)]
    pub phone: PatchNullable<String>,
    #[serde(default)]
    pub postal_address_as_full_text: PatchNullable<String>,
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_2: PatchNullable<String>,
    #[serde(default)]
    pub postcode: PatchNullable<String>,
    #[serde(default)]
    pub consented_to_data_sharing: PatchValue<String>,
    #[serde(default)]
    pub signature_image_data_url: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            family_name: self.family_name.apply(current.family_name),
            given_name: self.given_name.apply(current.given_name),
            birth_date: self.birth_date.apply(current.birth_date),
            sex: self.sex.apply(current.sex),
            nationality_as_iso_3166_1_alpha_3: self.nationality_as_iso_3166_1_alpha_3.apply(current.nationality_as_iso_3166_1_alpha_3),
            travel_document_kind: self.travel_document_kind.apply(current.travel_document_kind),
            travel_document_number: self.travel_document_number.apply(current.travel_document_number),
            travel_document_issuer_as_iso_3166_1_alpha_3: self.travel_document_issuer_as_iso_3166_1_alpha_3.apply(current.travel_document_issuer_as_iso_3166_1_alpha_3),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            consented_to_data_sharing: self.consented_to_data_sharing.apply(current.consented_to_data_sharing),
            signature_image_data_url: self.signature_image_data_url.apply(current.signature_image_data_url),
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
        .prefix("api/international-certificate-of-vaccination-or-prophylaxis/patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
