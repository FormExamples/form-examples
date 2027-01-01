//! Patient controller.
#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::patients::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Parameters accepted when creating or updating a patient record.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Given name.
    pub given_name: String,
    /// Family name.
    pub family_name: String,
    /// Birth date.
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Date,
    /// Sex.
    pub sex: String,
    /// Email.
    #[validate(length(max = TEXT_MAX))]
    pub email: Option<String>,
    /// Phone.
    #[validate(length(max = TEXT_MAX))]
    pub phone: Option<String>,
    /// Postal address as full text.
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: Option<String>,
    /// Country as iso 3166 1 alpha 2.
    pub country_as_iso_3166_1_alpha_2: Option<String>,
    /// Postcode.
    #[validate(length(max = TEXT_MAX))]
    pub postcode: Option<String>,
    /// United kingdom NHS number.
    pub united_kingdom_nhs_number: Option<String>,
    /// Hospital mrn.
    pub hospital_mrn: Option<String>,
    /// Height as cm.
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub height_as_cm: Option<f64>,
    /// Weight as kg.
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_as_kg: Option<f64>,
    /// Body mass index.
    #[validate(range(min = -999.9, max = 999.9))]
    pub body_mass_index: Option<f64>,
    /// Allergies summary.
    #[validate(length(max = TEXT_MAX))]
    pub allergies_summary: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patients (given_name, family_name, birth_date, sex, email, \
            phone, postal_address_as_full_text, country_as_iso_3166_1_alpha_2, postcode, \
            united_kingdom_nhs_number, hospital_mrn, height_as_cm, weight_as_kg, \
            body_mass_index, allergies_summary) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(self.birth_date)
        .bind(&self.sex)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.hospital_mrn)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(&self.allergies_summary)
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
            "UPDATE patients SET given_name = $2, family_name = $3, birth_date = $4, sex \
            = $5, email = $6, phone = $7, postal_address_as_full_text = $8, \
            country_as_iso_3166_1_alpha_2 = $9, postcode = $10, \
            united_kingdom_nhs_number = $11, hospital_mrn = $12, height_as_cm = $13, \
            weight_as_kg = $14, body_mass_index = $15, allergies_summary = $16, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(self.birth_date)
        .bind(&self.sex)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.hospital_mrn)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(&self.allergies_summary)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List every patient record.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Create a new patient record.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

/// Patch params.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    /// Given name.
    #[serde(default)]
    pub given_name: PatchValue<String>,
    /// Family name.
    #[serde(default)]
    pub family_name: PatchValue<String>,
    /// Birth date.
    #[serde(default)]
    pub birth_date: PatchValue<Date>,
    /// Sex.
    #[serde(default)]
    pub sex: PatchValue<String>,
    /// Email.
    #[serde(default)]
    pub email: PatchNullable<String>,
    /// Phone.
    #[serde(default)]
    pub phone: PatchNullable<String>,
    /// Postal address as full text.
    #[serde(default)]
    pub postal_address_as_full_text: PatchNullable<String>,
    /// Country as iso 3166 1 alpha 2.
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_2: PatchNullable<String>,
    /// Postcode.
    #[serde(default)]
    pub postcode: PatchNullable<String>,
    /// United kingdom NHS number.
    #[serde(default)]
    pub united_kingdom_nhs_number: PatchNullable<String>,
    /// Hospital mrn.
    #[serde(default)]
    pub hospital_mrn: PatchNullable<String>,
    /// Height as cm.
    #[serde(default)]
    pub height_as_cm: PatchNullable<f64>,
    /// Weight as kg.
    #[serde(default)]
    pub weight_as_kg: PatchNullable<f64>,
    /// Body mass index.
    #[serde(default)]
    pub body_mass_index: PatchNullable<f64>,
    /// Allergies summary.
    #[serde(default)]
    pub allergies_summary: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            given_name: self.given_name.apply(current.given_name),
            family_name: self.family_name.apply(current.family_name),
            birth_date: self.birth_date.apply(current.birth_date),
            sex: self.sex.apply(current.sex),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            united_kingdom_nhs_number: self.united_kingdom_nhs_number.apply(current.united_kingdom_nhs_number),
            hospital_mrn: self.hospital_mrn.apply(current.hospital_mrn),
            height_as_cm: self.height_as_cm.apply(current.height_as_cm),
            weight_as_kg: self.weight_as_kg.apply(current.weight_as_kg),
            body_mass_index: self.body_mass_index.apply(current.body_mass_index),
            allergies_summary: self.allergies_summary.apply(current.allergies_summary),
        }
    }
}

/// Merge patch.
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

/// Update the patient record identified by `id`.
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

/// Remove the patient record identified by `id`.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Fetch the single patient record identified by `id`.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Build the routes for the patients resource.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-operation-note/patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
