#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::certificate_providers::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub title: String,
    pub given_name: String,
    pub family_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub email: String,
    #[validate(length(max = TEXT_MAX))]
    pub phone: String,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: String,
    pub country_as_iso_3166_1_alpha_2: String,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: String,
    pub route: String,
    pub profession: String,
    pub profession_registration_number: String,
    #[validate(range(min = -999.9, max = 999.9))]
    pub years_known_donor: Option<f64>,
    pub relationship_to_donor: String,
    pub declared_not_family: String,
    pub declared_not_employee: String,
    pub declared_not_attorney: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO certificate_providers (title, given_name, family_name, email, \
            phone, postal_address_as_full_text, country_as_iso_3166_1_alpha_2, postcode, \
            route, profession, profession_registration_number, years_known_donor, \
            relationship_to_donor, declared_not_family, declared_not_employee, \
            declared_not_attorney) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, \
            $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(&self.title)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.route)
        .bind(&self.profession)
        .bind(&self.profession_registration_number)
        .bind(self.years_known_donor)
        .bind(&self.relationship_to_donor)
        .bind(&self.declared_not_family)
        .bind(&self.declared_not_employee)
        .bind(&self.declared_not_attorney)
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
            "UPDATE certificate_providers SET title = $2, given_name = $3, family_name = \
            $4, email = $5, phone = $6, postal_address_as_full_text = $7, \
            country_as_iso_3166_1_alpha_2 = $8, postcode = $9, route = $10, profession = \
            $11, profession_registration_number = $12, years_known_donor = $13, \
            relationship_to_donor = $14, declared_not_family = $15, \
            declared_not_employee = $16, declared_not_attorney = $17, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(&self.title)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.route)
        .bind(&self.profession)
        .bind(&self.profession_registration_number)
        .bind(self.years_known_donor)
        .bind(&self.relationship_to_donor)
        .bind(&self.declared_not_family)
        .bind(&self.declared_not_employee)
        .bind(&self.declared_not_attorney)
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
    pub given_name: PatchValue<String>,
    #[serde(default)]
    pub family_name: PatchValue<String>,
    #[serde(default)]
    pub email: PatchValue<String>,
    #[serde(default)]
    pub phone: PatchValue<String>,
    #[serde(default)]
    pub postal_address_as_full_text: PatchValue<String>,
    #[serde(default)]
    pub country_as_iso_3166_1_alpha_2: PatchValue<String>,
    #[serde(default)]
    pub postcode: PatchValue<String>,
    #[serde(default)]
    pub route: PatchValue<String>,
    #[serde(default)]
    pub profession: PatchValue<String>,
    #[serde(default)]
    pub profession_registration_number: PatchValue<String>,
    #[serde(default)]
    pub years_known_donor: PatchNullable<f64>,
    #[serde(default)]
    pub relationship_to_donor: PatchValue<String>,
    #[serde(default)]
    pub declared_not_family: PatchValue<String>,
    #[serde(default)]
    pub declared_not_employee: PatchValue<String>,
    #[serde(default)]
    pub declared_not_attorney: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            title: self.title.apply(current.title),
            given_name: self.given_name.apply(current.given_name),
            family_name: self.family_name.apply(current.family_name),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            route: self.route.apply(current.route),
            profession: self.profession.apply(current.profession),
            profession_registration_number: self.profession_registration_number.apply(current.profession_registration_number),
            years_known_donor: self.years_known_donor.apply(current.years_known_donor),
            relationship_to_donor: self.relationship_to_donor.apply(current.relationship_to_donor),
            declared_not_family: self.declared_not_family.apply(current.declared_not_family),
            declared_not_employee: self.declared_not_employee.apply(current.declared_not_employee),
            declared_not_attorney: self.declared_not_attorney.apply(current.declared_not_attorney),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/certificate_providers/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
