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
    pub name: String,
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Option<Date>,
    pub sex_at_birth: String,
    pub nationality_as_iso_3166_1_alpha_2: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub passport_number: String,
    pub united_kingdom_nhs_number: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub national_health_id: String,
    #[validate(length(max = TEXT_MAX))]
    pub email: String,
    #[validate(length(max = TEXT_MAX))]
    pub phone: String,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: String,
    pub country_as_iso_3166_1_alpha_2: Option<String>,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: String,
    #[validate(length(max = TEXT_MAX))]
    pub emergency_contact_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub emergency_contact_relationship: String,
    #[validate(length(max = TEXT_MAX))]
    pub emergency_contact_phone: String,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_as_kg: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub height_as_cm: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patients (name, birth_date, sex_at_birth, \
            nationality_as_iso_3166_1_alpha_2, passport_number, \
            united_kingdom_nhs_number, national_health_id, email, phone, \
            postal_address_as_full_text, country_as_iso_3166_1_alpha_2, postcode, \
            emergency_contact_name, emergency_contact_relationship, \
            emergency_contact_phone, weight_as_kg, height_as_cm) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *",
        )
        .bind(&self.name)
        .bind(self.birth_date)
        .bind(&self.sex_at_birth)
        .bind(&self.nationality_as_iso_3166_1_alpha_2)
        .bind(&self.passport_number)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.national_health_id)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.emergency_contact_name)
        .bind(&self.emergency_contact_relationship)
        .bind(&self.emergency_contact_phone)
        .bind(self.weight_as_kg)
        .bind(self.height_as_cm)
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
            "UPDATE patients SET name = $2, birth_date = $3, sex_at_birth = $4, \
            nationality_as_iso_3166_1_alpha_2 = $5, passport_number = $6, \
            united_kingdom_nhs_number = $7, national_health_id = $8, email = $9, phone = \
            $10, postal_address_as_full_text = $11, country_as_iso_3166_1_alpha_2 = $12, \
            postcode = $13, emergency_contact_name = $14, emergency_contact_relationship \
            = $15, emergency_contact_phone = $16, weight_as_kg = $17, height_as_cm = \
            $18, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(&self.name)
        .bind(self.birth_date)
        .bind(&self.sex_at_birth)
        .bind(&self.nationality_as_iso_3166_1_alpha_2)
        .bind(&self.passport_number)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.national_health_id)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.emergency_contact_name)
        .bind(&self.emergency_contact_relationship)
        .bind(&self.emergency_contact_phone)
        .bind(self.weight_as_kg)
        .bind(self.height_as_cm)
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
    pub birth_date: PatchNullable<Date>,
    #[serde(default)]
    pub sex_at_birth: PatchValue<String>,
    #[serde(default)]
    pub nationality_as_iso_3166_1_alpha_2: PatchNullable<String>,
    #[serde(default)]
    pub passport_number: PatchValue<String>,
    #[serde(default)]
    pub united_kingdom_nhs_number: PatchNullable<String>,
    #[serde(default)]
    pub national_health_id: PatchValue<String>,
    #[serde(default)]
    pub email: PatchValue<String>,
    #[serde(default)]
    pub phone: PatchValue<String>,
    #[serde(default)]
    pub postal_address_as_full_text: PatchValue<String>,
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_2: PatchNullable<String>,
    #[serde(default)]
    pub postcode: PatchValue<String>,
    #[serde(default)]
    pub emergency_contact_name: PatchValue<String>,
    #[serde(default)]
    pub emergency_contact_relationship: PatchValue<String>,
    #[serde(default)]
    pub emergency_contact_phone: PatchValue<String>,
    #[serde(default)]
    pub weight_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub height_as_cm: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            name: self.name.apply(current.name),
            birth_date: self.birth_date.apply(current.birth_date),
            sex_at_birth: self.sex_at_birth.apply(current.sex_at_birth),
            nationality_as_iso_3166_1_alpha_2: self.nationality_as_iso_3166_1_alpha_2.apply(current.nationality_as_iso_3166_1_alpha_2),
            passport_number: self.passport_number.apply(current.passport_number),
            united_kingdom_nhs_number: self.united_kingdom_nhs_number.apply(current.united_kingdom_nhs_number),
            national_health_id: self.national_health_id.apply(current.national_health_id),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            emergency_contact_name: self.emergency_contact_name.apply(current.emergency_contact_name),
            emergency_contact_relationship: self.emergency_contact_relationship.apply(current.emergency_contact_relationship),
            emergency_contact_phone: self.emergency_contact_phone.apply(current.emergency_contact_phone),
            weight_as_kg: self.weight_as_kg.apply(current.weight_as_kg),
            height_as_cm: self.height_as_cm.apply(current.height_as_cm),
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
        .prefix("api/medical-information-form-for-air-travel/patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
