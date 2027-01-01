#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::people::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    #[validate(length(max = TEXT_MAX))]
    pub title: String,
    #[validate(length(max = TEXT_MAX))]
    pub given_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub family_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub other_names: String,
    #[validate(custom(function = "plausible_date"))]
    pub date_of_birth: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub email: String,
    #[validate(length(max = TEXT_MAX))]
    pub phone: String,
    pub address_id: Option<Uuid>,
    pub is_trust_corporation: bool,
    #[validate(length(max = TEXT_MAX))]
    pub trust_corporation_number: String,
    pub is_bankrupt: bool,
    pub has_debt_relief_order: bool,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO people (title, given_name, family_name, other_names, \
            date_of_birth, email, phone, address_id, is_trust_corporation, \
            trust_corporation_number, is_bankrupt, has_debt_relief_order) VALUES ($1, \
            $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *",
        )
        .bind(&self.title)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.other_names)
        .bind(self.date_of_birth)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(self.address_id)
        .bind(self.is_trust_corporation)
        .bind(&self.trust_corporation_number)
        .bind(self.is_bankrupt)
        .bind(self.has_debt_relief_order)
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
            "UPDATE people SET title = $2, given_name = $3, family_name = $4, other_names \
            = $5, date_of_birth = $6, email = $7, phone = $8, address_id = $9, \
            is_trust_corporation = $10, trust_corporation_number = $11, is_bankrupt = \
            $12, has_debt_relief_order = $13, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($14::timestamptz IS NULL OR updated_at = $14) RETURNING *",
        )
        .bind(id)
        .bind(&self.title)
        .bind(&self.given_name)
        .bind(&self.family_name)
        .bind(&self.other_names)
        .bind(self.date_of_birth)
        .bind(&self.email)
        .bind(&self.phone)
        .bind(self.address_id)
        .bind(self.is_trust_corporation)
        .bind(&self.trust_corporation_number)
        .bind(self.is_bankrupt)
        .bind(self.has_debt_relief_order)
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
    pub other_names: PatchValue<String>,
    #[serde(default)]
    pub date_of_birth: PatchNullable<Date>,
    #[serde(default)]
    pub email: PatchValue<String>,
    #[serde(default)]
    pub phone: PatchValue<String>,
    #[serde(default)]
    pub address_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub is_trust_corporation: PatchValue<bool>,
    #[serde(default)]
    pub trust_corporation_number: PatchValue<String>,
    #[serde(default)]
    pub is_bankrupt: PatchValue<bool>,
    #[serde(default)]
    pub has_debt_relief_order: PatchValue<bool>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            title: self.title.apply(current.title),
            given_name: self.given_name.apply(current.given_name),
            family_name: self.family_name.apply(current.family_name),
            other_names: self.other_names.apply(current.other_names),
            date_of_birth: self.date_of_birth.apply(current.date_of_birth),
            email: self.email.apply(current.email),
            phone: self.phone.apply(current.phone),
            address_id: self.address_id.apply(current.address_id),
            is_trust_corporation: self.is_trust_corporation.apply(current.is_trust_corporation),
            trust_corporation_number: self.trust_corporation_number.apply(current.trust_corporation_number),
            is_bankrupt: self.is_bankrupt.apply(current.is_bankrupt),
            has_debt_relief_order: self.has_debt_relief_order.apply(current.has_debt_relief_order),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/people/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
