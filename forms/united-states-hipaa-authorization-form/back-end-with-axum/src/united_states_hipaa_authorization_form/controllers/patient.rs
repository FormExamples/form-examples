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
    pub name: String,
    #[validate(custom(function = "plausible_date"))]
    pub birth_date: Option<Date>,
    pub social_security_number: String,
    #[validate(length(max = TEXT_MAX))]
    pub street_address: String,
    pub city: String,
    pub state: String,
    pub zip_code: String,
    pub phone: String,
    pub email: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patients (name, birth_date, social_security_number, \
            street_address, city, state, zip_code, phone, email) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(&self.name)
        .bind(self.birth_date)
        .bind(&self.social_security_number)
        .bind(&self.street_address)
        .bind(&self.city)
        .bind(&self.state)
        .bind(&self.zip_code)
        .bind(&self.phone)
        .bind(&self.email)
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
            "UPDATE patients SET name = $2, birth_date = $3, social_security_number = $4, \
            street_address = $5, city = $6, state = $7, zip_code = $8, phone = $9, email \
            = $10, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(&self.name)
        .bind(self.birth_date)
        .bind(&self.social_security_number)
        .bind(&self.street_address)
        .bind(&self.city)
        .bind(&self.state)
        .bind(&self.zip_code)
        .bind(&self.phone)
        .bind(&self.email)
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
    pub social_security_number: PatchValue<String>,
    #[serde(default)]
    pub street_address: PatchValue<String>,
    #[serde(default)]
    pub city: PatchValue<String>,
    #[serde(default)]
    pub state: PatchValue<String>,
    #[serde(default)]
    pub zip_code: PatchValue<String>,
    #[serde(default)]
    pub phone: PatchValue<String>,
    #[serde(default)]
    pub email: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            name: self.name.apply(current.name),
            birth_date: self.birth_date.apply(current.birth_date),
            social_security_number: self.social_security_number.apply(current.social_security_number),
            street_address: self.street_address.apply(current.street_address),
            city: self.city.apply(current.city),
            state: self.state.apply(current.state),
            zip_code: self.zip_code.apply(current.zip_code),
            phone: self.phone.apply(current.phone),
            email: self.email.apply(current.email),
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
        .prefix("api/united-states-hipaa-authorization-form/patients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
