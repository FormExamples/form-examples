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
    pub given_name: String,
    pub family_name: String,
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Date,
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
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub waist_as_cm: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub height_as_cm: Option<f64>,
    #[validate(range(min = -9999.9, max = 9999.9))]
    pub weight_as_kg: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub body_mass_index: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub waist_height_ratio: Option<f64>,
    #[validate(range(min = -999.9, max = 999.9))]
    pub vo2_max: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patients (given_name, family_name, birth_date, email, phone, \
            postal_address_as_full_text, country_as_iso_3166_1_alpha_2, postcode, \
            united_kingdom_nhs_number, waist_as_cm, height_as_cm, weight_as_kg, \
            body_mass_index, waist_height_ratio, vo2_max) VALUES ($1, $2, $3, $4, $5, \
            $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *",
        )
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(self.birth_date)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(self.waist_as_cm)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(self.waist_height_ratio)
        .bind(self.vo2_max)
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
            "UPDATE patients SET given_name = $2, family_name = $3, birth_date = $4, \
            email = $5, phone = $6, postal_address_as_full_text = $7, \
            country_as_iso_3166_1_alpha_2 = $8, postcode = $9, united_kingdom_nhs_number \
            = $10, waist_as_cm = $11, height_as_cm = $12, weight_as_kg = $13, \
            body_mass_index = $14, waist_height_ratio = $15, vo2_max = $16, updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(self.birth_date)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(self.waist_as_cm)
        .bind(self.height_as_cm)
        .bind(self.weight_as_kg)
        .bind(self.body_mass_index)
        .bind(self.waist_height_ratio)
        .bind(self.vo2_max)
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
    pub given_name: PatchValue<String>,
    #[serde(default)]
    pub family_name: PatchValue<String>,
    #[serde(default)]
    pub birth_date: PatchValue<Date>,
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
    pub waist_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub height_as_cm: PatchNullable<f64>,
    #[serde(default)]
    pub weight_as_kg: PatchNullable<f64>,
    #[serde(default)]
    pub body_mass_index: PatchNullable<f64>,
    #[serde(default)]
    pub waist_height_ratio: PatchNullable<f64>,
    #[serde(default)]
    pub vo2_max: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            given_name: self.given_name.apply(current.given_name),
            family_name: self.family_name.apply(current.family_name),
            birth_date: self.birth_date.apply(current.birth_date),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            united_kingdom_nhs_number: self.united_kingdom_nhs_number.apply(current.united_kingdom_nhs_number),
            waist_as_cm: self.waist_as_cm.apply(current.waist_as_cm),
            height_as_cm: self.height_as_cm.apply(current.height_as_cm),
            weight_as_kg: self.weight_as_kg.apply(current.weight_as_kg),
            body_mass_index: self.body_mass_index.apply(current.body_mass_index),
            waist_height_ratio: self.waist_height_ratio.apply(current.waist_height_ratio),
            vo2_max: self.vo2_max.apply(current.vo2_max),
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
        .prefix("api/emergency-medical-technician-psychomotor-examination/patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
