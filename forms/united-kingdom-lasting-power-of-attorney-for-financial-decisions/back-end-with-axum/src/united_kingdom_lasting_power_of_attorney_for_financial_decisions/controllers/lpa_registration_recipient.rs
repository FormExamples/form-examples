//! Lpa registration recipient module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpa_registration_recipients::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Lpa id.
    pub lpa_id: Uuid,
    /// Recipient kind.
    #[validate(length(max = TEXT_MAX))]
    pub recipient_kind: String,
    /// Recipient person id.
    pub recipient_person_id: Option<Uuid>,
    /// Company name.
    #[validate(length(max = TEXT_MAX))]
    pub company_name: String,
    /// Prefers post.
    pub prefers_post: bool,
    /// Prefers phone.
    pub prefers_phone: bool,
    /// Prefers email.
    pub prefers_email: bool,
    /// Prefers welsh.
    pub prefers_welsh: bool,
    /// Contact phone.
    #[validate(length(max = TEXT_MAX))]
    pub contact_phone: String,
    /// Contact email.
    #[validate(length(max = TEXT_MAX))]
    pub contact_email: String,
    /// Other first names.
    #[validate(length(max = TEXT_MAX))]
    pub other_given_name: String,
    /// Other last name.
    #[validate(length(max = TEXT_MAX))]
    pub other_family_name: String,
    /// Other address line 1.
    #[validate(length(max = TEXT_MAX))]
    pub other_address_line_1: String,
    /// Other address line 2.
    #[validate(length(max = TEXT_MAX))]
    pub other_address_line_2: String,
    /// Other address line 3.
    #[validate(length(max = TEXT_MAX))]
    pub other_address_line_3: String,
    /// Other postcode.
    #[validate(length(max = TEXT_MAX))]
    pub other_postcode: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpa_registration_recipients (lpa_id, recipient_kind, \
            recipient_person_id, company_name, prefers_post, prefers_phone, \
            prefers_email, prefers_welsh, contact_phone, contact_email, \
            other_given_name, other_family_name, other_address_line_1, \
            other_address_line_2, other_address_line_3, other_postcode) VALUES ($1, $2, \
            $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *",
        )
        .bind(self.lpa_id)
        .bind(&self.recipient_kind)
        .bind(self.recipient_person_id)
        .bind(&self.company_name)
        .bind(self.prefers_post)
        .bind(self.prefers_phone)
        .bind(self.prefers_email)
        .bind(self.prefers_welsh)
        .bind(&self.contact_phone)
        .bind(&self.contact_email)
        .bind(&self.other_given_name)
        .bind(&self.other_family_name)
        .bind(&self.other_address_line_1)
        .bind(&self.other_address_line_2)
        .bind(&self.other_address_line_3)
        .bind(&self.other_postcode)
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
            "UPDATE lpa_registration_recipients SET lpa_id = $2, recipient_kind = $3, \
            recipient_person_id = $4, company_name = $5, prefers_post = $6, \
            prefers_phone = $7, prefers_email = $8, prefers_welsh = $9, contact_phone = \
            $10, contact_email = $11, other_given_name = $12, other_family_name = $13, \
            other_address_line_1 = $14, other_address_line_2 = $15, other_address_line_3 \
            = $16, other_postcode = $17, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.lpa_id)
        .bind(&self.recipient_kind)
        .bind(self.recipient_person_id)
        .bind(&self.company_name)
        .bind(self.prefers_post)
        .bind(self.prefers_phone)
        .bind(self.prefers_email)
        .bind(self.prefers_welsh)
        .bind(&self.contact_phone)
        .bind(&self.contact_email)
        .bind(&self.other_given_name)
        .bind(&self.other_family_name)
        .bind(&self.other_address_line_1)
        .bind(&self.other_address_line_2)
        .bind(&self.other_address_line_3)
        .bind(&self.other_postcode)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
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
    pub lpa_id: PatchValue<Uuid>,
    #[serde(default)]
    pub recipient_kind: PatchValue<String>,
    #[serde(default)]
    pub recipient_person_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub company_name: PatchValue<String>,
    #[serde(default)]
    pub prefers_post: PatchValue<bool>,
    #[serde(default)]
    pub prefers_phone: PatchValue<bool>,
    #[serde(default)]
    pub prefers_email: PatchValue<bool>,
    #[serde(default)]
    pub prefers_welsh: PatchValue<bool>,
    #[serde(default)]
    pub contact_phone: PatchValue<String>,
    #[serde(default)]
    pub contact_email: PatchValue<String>,
    #[serde(default)]
    pub other_given_name: PatchValue<String>,
    #[serde(default)]
    pub other_family_name: PatchValue<String>,
    #[serde(default)]
    pub other_address_line_1: PatchValue<String>,
    #[serde(default)]
    pub other_address_line_2: PatchValue<String>,
    #[serde(default)]
    pub other_address_line_3: PatchValue<String>,
    #[serde(default)]
    pub other_postcode: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            lpa_id: self.lpa_id.apply(current.lpa_id),
            recipient_kind: self.recipient_kind.apply(current.recipient_kind),
            recipient_person_id: self.recipient_person_id.apply(current.recipient_person_id),
            company_name: self.company_name.apply(current.company_name),
            prefers_post: self.prefers_post.apply(current.prefers_post),
            prefers_phone: self.prefers_phone.apply(current.prefers_phone),
            prefers_email: self.prefers_email.apply(current.prefers_email),
            prefers_welsh: self.prefers_welsh.apply(current.prefers_welsh),
            contact_phone: self.contact_phone.apply(current.contact_phone),
            contact_email: self.contact_email.apply(current.contact_email),
            other_given_name: self.other_given_name.apply(current.other_given_name),
            other_family_name: self.other_family_name.apply(current.other_family_name),
            other_address_line_1: self.other_address_line_1.apply(current.other_address_line_1),
            other_address_line_2: self.other_address_line_2.apply(current.other_address_line_2),
            other_address_line_3: self.other_address_line_3.apply(current.other_address_line_3),
            other_postcode: self.other_postcode.apply(current.other_postcode),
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

/// Update.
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

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/lpa_registration_recipients/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
