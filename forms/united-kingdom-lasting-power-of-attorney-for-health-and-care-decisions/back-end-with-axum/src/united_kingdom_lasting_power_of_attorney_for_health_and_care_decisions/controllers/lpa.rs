#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpas::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub donor_id: Uuid,
    pub certificate_provider_id: Option<Uuid>,
    pub form_version: String,
    pub jurisdiction: String,
    pub status: String,
    pub opg_reference: String,
    pub registered_at: Option<DateTimeWithTimeZone>,
    pub effective_from: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpas (donor_id, certificate_provider_id, form_version, \
            jurisdiction, status, opg_reference, registered_at, effective_from, notes) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(self.donor_id)
        .bind(self.certificate_provider_id)
        .bind(&self.form_version)
        .bind(&self.jurisdiction)
        .bind(&self.status)
        .bind(&self.opg_reference)
        .bind(self.registered_at)
        .bind(self.effective_from)
        .bind(&self.notes)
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
            "UPDATE lpas SET donor_id = $2, certificate_provider_id = $3, form_version = \
            $4, jurisdiction = $5, status = $6, opg_reference = $7, registered_at = $8, \
            effective_from = $9, notes = $10, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(self.donor_id)
        .bind(self.certificate_provider_id)
        .bind(&self.form_version)
        .bind(&self.jurisdiction)
        .bind(&self.status)
        .bind(&self.opg_reference)
        .bind(self.registered_at)
        .bind(self.effective_from)
        .bind(&self.notes)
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
    pub donor_id: PatchValue<Uuid>,
    #[serde(default)]
    pub certificate_provider_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub form_version: PatchValue<String>,
    #[serde(default)]
    pub jurisdiction: PatchValue<String>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub opg_reference: PatchValue<String>,
    #[serde(default)]
    pub registered_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub effective_from: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            donor_id: self.donor_id.apply(current.donor_id),
            certificate_provider_id: self.certificate_provider_id.apply(current.certificate_provider_id),
            form_version: self.form_version.apply(current.form_version),
            jurisdiction: self.jurisdiction.apply(current.jurisdiction),
            status: self.status.apply(current.status),
            opg_reference: self.opg_reference.apply(current.opg_reference),
            registered_at: self.registered_at.apply(current.registered_at),
            effective_from: self.effective_from.apply(current.effective_from),
            notes: self.notes.apply(current.notes),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/lpas/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
