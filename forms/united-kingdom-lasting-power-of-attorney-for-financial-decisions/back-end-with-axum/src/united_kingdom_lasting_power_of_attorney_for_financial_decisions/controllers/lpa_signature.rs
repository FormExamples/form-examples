//! Lpa signature module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpa_signatures::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Lpa id.
    pub lpa_id: Uuid,
    /// Signatory person id.
    pub signatory_person_id: Uuid,
    /// Role.
    #[validate(length(max = TEXT_MAX))]
    pub role: String,
    /// Lp1f section.
    pub lp1f_section: i32,
    /// Signature blob path.
    #[validate(length(max = TEXT_MAX))]
    pub signature_blob_path: String,
    /// Signed on.
    #[validate(custom(function = "plausible_date"))]
    pub signed_on: Option<Date>,
    /// Signed on behalf full name.
    #[validate(length(max = TEXT_MAX))]
    pub signed_on_behalf_full_name: String,
    /// Is witnessed.
    pub is_witnessed: bool,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpa_signatures (lpa_id, signatory_person_id, role, lp1f_section, \
            signature_blob_path, signed_on, signed_on_behalf_full_name, is_witnessed) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.lpa_id)
        .bind(self.signatory_person_id)
        .bind(&self.role)
        .bind(self.lp1f_section)
        .bind(&self.signature_blob_path)
        .bind(self.signed_on)
        .bind(&self.signed_on_behalf_full_name)
        .bind(self.is_witnessed)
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
            "UPDATE lpa_signatures SET lpa_id = $2, signatory_person_id = $3, role = $4, \
            lp1f_section = $5, signature_blob_path = $6, signed_on = $7, \
            signed_on_behalf_full_name = $8, is_witnessed = $9, updated_at = now() WHERE \
            id = $1 AND deleted_at IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.lpa_id)
        .bind(self.signatory_person_id)
        .bind(&self.role)
        .bind(self.lp1f_section)
        .bind(&self.signature_blob_path)
        .bind(self.signed_on)
        .bind(&self.signed_on_behalf_full_name)
        .bind(self.is_witnessed)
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
    pub signatory_person_id: PatchValue<Uuid>,
    #[serde(default)]
    pub role: PatchValue<String>,
    #[serde(default)]
    pub lp1f_section: PatchValue<i32>,
    #[serde(default)]
    pub signature_blob_path: PatchValue<String>,
    #[serde(default)]
    pub signed_on: PatchNullable<Date>,
    #[serde(default)]
    pub signed_on_behalf_full_name: PatchValue<String>,
    #[serde(default)]
    pub is_witnessed: PatchValue<bool>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            lpa_id: self.lpa_id.apply(current.lpa_id),
            signatory_person_id: self.signatory_person_id.apply(current.signatory_person_id),
            role: self.role.apply(current.role),
            lp1f_section: self.lp1f_section.apply(current.lp1f_section),
            signature_blob_path: self.signature_blob_path.apply(current.signature_blob_path),
            signed_on: self.signed_on.apply(current.signed_on),
            signed_on_behalf_full_name: self.signed_on_behalf_full_name.apply(current.signed_on_behalf_full_name),
            is_witnessed: self.is_witnessed.apply(current.is_witnessed),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/lpa_signatures/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
