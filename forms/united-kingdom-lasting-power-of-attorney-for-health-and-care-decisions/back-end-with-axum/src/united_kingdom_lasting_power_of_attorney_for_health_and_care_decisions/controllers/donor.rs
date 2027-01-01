#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::donors::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub title: String,
    pub given_name: String,
    pub family_name: String,
    pub other_names_used: String,
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub email: String,
    #[validate(length(max = TEXT_MAX))]
    pub phone: String,
    #[validate(length(max = TEXT_MAX))]
    pub postal_address_as_full_text: String,
    pub country_as_iso_3166_1_alpha_2: String,
    #[validate(length(max = TEXT_MAX))]
    pub postcode: String,
    pub united_kingdom_nhs_number: Option<String>,
    pub jurisdiction: String,
    pub preferred_language: String,
    pub capacity_declared: String,
    pub capacity_declared_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO donors (title, given_name, family_name, other_names_used, \
            birth_date, email, phone, postal_address_as_full_text, \
            country_as_iso_3166_1_alpha_2, postcode, united_kingdom_nhs_number, \
            jurisdiction, preferred_language, capacity_declared, capacity_declared_at) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) \
            RETURNING *",
        )
        .bind(&self.title)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.other_names_used)
        .bind(self.birth_date)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.jurisdiction)
        .bind(&self.preferred_language)
        .bind(&self.capacity_declared)
        .bind(self.capacity_declared_at)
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
            "UPDATE donors SET title = $2, given_name = $3, family_name = $4, \
            other_names_used = $5, birth_date = $6, email = $7, phone = $8, \
            postal_address_as_full_text = $9, country_as_iso_3166_1_alpha_2 = $10, \
            postcode = $11, united_kingdom_nhs_number = $12, jurisdiction = $13, \
            preferred_language = $14, capacity_declared = $15, capacity_declared_at = \
            $16, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(&self.title)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.other_names_used)
        .bind(self.birth_date)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(&self.postal_address_as_full_text)
        .bind(&self.country_as_iso_3166_1_alpha_2)
        .bind(&self.postcode)
        .bind(&self.united_kingdom_nhs_number)
        .bind(&self.jurisdiction)
        .bind(&self.preferred_language)
        .bind(&self.capacity_declared)
        .bind(self.capacity_declared_at)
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
    pub other_names_used: PatchValue<String>,
    #[serde(default)]
    pub birth_date: PatchNullable<Date>,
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
    pub united_kingdom_nhs_number: PatchNullable<String>,
    #[serde(default)]
    pub jurisdiction: PatchValue<String>,
    #[serde(default)]
    pub preferred_language: PatchValue<String>,
    #[serde(default)]
    pub capacity_declared: PatchValue<String>,
    #[serde(default)]
    pub capacity_declared_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            title: self.title.apply(current.title),
            given_name: self.given_name.apply(current.given_name),
            family_name: self.family_name.apply(current.family_name),
            other_names_used: self.other_names_used.apply(current.other_names_used),
            birth_date: self.birth_date.apply(current.birth_date),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            postal_address_as_full_text: self.postal_address_as_full_text.apply(current.postal_address_as_full_text),
            country_as_iso_3166_1_alpha_2: self.country_as_iso_3166_1_alpha_2.apply(current.country_as_iso_3166_1_alpha_2),
            postcode: self.postcode.apply(current.postcode),
            united_kingdom_nhs_number: self.united_kingdom_nhs_number.apply(current.united_kingdom_nhs_number),
            jurisdiction: self.jurisdiction.apply(current.jurisdiction),
            preferred_language: self.preferred_language.apply(current.preferred_language),
            capacity_declared: self.capacity_declared.apply(current.capacity_declared),
            capacity_declared_at: self.capacity_declared_at.apply(current.capacity_declared_at),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/donors/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
