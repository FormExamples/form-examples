#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::authorized_recipients::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub release_form_id: Uuid,
    pub recipient_name: String,
    pub recipient_organization: String,
    #[validate(length(max = TEXT_MAX))]
    pub recipient_address: String,
    pub recipient_phone: String,
    pub recipient_email: String,
    pub recipient_role: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO authorized_recipients (release_form_id, recipient_name, \
            recipient_organization, recipient_address, recipient_phone, recipient_email, \
            recipient_role) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.release_form_id)
        .bind(&self.recipient_name)
        .bind(&self.recipient_organization)
        .bind(&self.recipient_address)
        .bind(&self.recipient_phone)
        .bind(&self.recipient_email)
        .bind(&self.recipient_role)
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
            "UPDATE authorized_recipients SET release_form_id = $2, recipient_name = $3, \
            recipient_organization = $4, recipient_address = $5, recipient_phone = $6, \
            recipient_email = $7, recipient_role = $8, updated_at = now() WHERE id = $1 \
            AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.release_form_id)
        .bind(&self.recipient_name)
        .bind(&self.recipient_organization)
        .bind(&self.recipient_address)
        .bind(&self.recipient_phone)
        .bind(&self.recipient_email)
        .bind(&self.recipient_role)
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
    pub release_form_id: PatchValue<Uuid>,
    #[serde(default)]
    pub recipient_name: PatchValue<String>,
    #[serde(default)]
    pub recipient_organization: PatchValue<String>,
    #[serde(default)]
    pub recipient_address: PatchValue<String>,
    #[serde(default)]
    pub recipient_phone: PatchValue<String>,
    #[serde(default)]
    pub recipient_email: PatchValue<String>,
    #[serde(default)]
    pub recipient_role: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            release_form_id: self.release_form_id.apply(current.release_form_id),
            recipient_name: self.recipient_name.apply(current.recipient_name),
            recipient_organization: self.recipient_organization.apply(current.recipient_organization),
            recipient_address: self.recipient_address.apply(current.recipient_address),
            recipient_phone: self.recipient_phone.apply(current.recipient_phone),
            recipient_email: self.recipient_email.apply(current.recipient_email),
            recipient_role: self.recipient_role.apply(current.recipient_role),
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
        .prefix("api/medical-records-release-permission/authorized_recipients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
