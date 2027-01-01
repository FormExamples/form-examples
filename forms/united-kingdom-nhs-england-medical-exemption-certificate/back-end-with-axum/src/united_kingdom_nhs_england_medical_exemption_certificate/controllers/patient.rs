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
    #[validate(length(max = TEXT_MAX))]
    pub title: String,
    pub family_name: String,
    pub given_name: String,
    pub name: String,
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub sex: String,
    #[validate(length(max = TEXT_MAX))]
    pub email: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub phone: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: Option<String>,
    pub country_as_iso_3166_1_alpha_2: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: Option<String>,
    pub united_kingdom_nhs_number: Option<String>,
    pub full_time_education: String,
    #[validate(length(max = TEXT_MAX))]
    pub pregnancy_status: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patients (title, family_name, given_name, name, birth_date, sex, \
            email, phone, postal_address_as_full_text, country_as_iso_3166_1_alpha_2, \
            postcode, united_kingdom_nhs_number, full_time_education, pregnancy_status) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) \
            RETURNING *",
        )
        .bind(&self.title)
        .bind(&self.family_name)
        .bind(&self.given_name)
        .bind(&self.name)
        .bind(self.birth_date)
        .bind(&self.sex)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.full_time_education)
        .bind(&self.pregnancy_status)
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
            "UPDATE patients SET title = $2, family_name = $3, given_name = $4, name = $5, \
            birth_date = $6, sex = $7, email = $8, phone = $9, \
            postal_address_as_full_text = $10, country_as_iso_3166_1_alpha_2 = $11, \
            postcode = $12, united_kingdom_nhs_number = $13, full_time_education = $14, \
            pregnancy_status = $15, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(&self.title)
        .bind(&self.family_name)
        .bind(&self.given_name)
        .bind(&self.name)
        .bind(self.birth_date)
        .bind(&self.sex)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.full_time_education)
        .bind(&self.pregnancy_status)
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
    pub title: PatchValue<String>,
    #[serde(default)]
    pub family_name: PatchValue<String>,
    #[serde(default)]
    pub given_name: PatchValue<String>,
    #[serde(default)]
    pub name: PatchValue<String>,
    #[serde(default)]
    pub birth_date: PatchNullable<Date>,
    #[serde(default)]
    pub sex: PatchValue<String>,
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
    pub united_kingdom_nhs_number: PatchNullable<String>,
    #[serde(default)]
    pub full_time_education: PatchValue<String>,
    #[serde(default)]
    pub pregnancy_status: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            title: self.title.apply(current.title),
            family_name: self.family_name.apply(current.family_name),
            given_name: self.given_name.apply(current.given_name),
            name: self.name.apply(current.name),
            birth_date: self.birth_date.apply(current.birth_date),
            sex: self.sex.apply(current.sex),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            united_kingdom_nhs_number: self.united_kingdom_nhs_number.apply(current.united_kingdom_nhs_number),
            full_time_education: self.full_time_education.apply(current.full_time_education),
            pregnancy_status: self.pregnancy_status.apply(current.pregnancy_status),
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
        .prefix("api/united-kingdom-nhs-england-medical-exemption-certificate/patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
