#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::prescription_substitution_options::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub prescription_request_id: Uuid,
    pub allow_brand_substitution: String,
    pub allow_generic_substitution: String,
    pub allow_dosage_adjustment: String,
    #[validate(length(max = TEXT_MAX))]
    pub substitution_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO prescription_substitution_options (prescription_request_id, \
            allow_brand_substitution, allow_generic_substitution, \
            allow_dosage_adjustment, substitution_notes) VALUES ($1, $2, $3, $4, $5) \
            RETURNING *",
        )
        .bind(self.prescription_request_id)
        .bind(&self.allow_brand_substitution)
        .bind(&self.allow_generic_substitution)
        .bind(&self.allow_dosage_adjustment)
        .bind(&self.substitution_notes)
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
            "UPDATE prescription_substitution_options SET prescription_request_id = $2, \
            allow_brand_substitution = $3, allow_generic_substitution = $4, \
            allow_dosage_adjustment = $5, substitution_notes = $6, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($7::timestamptz IS NULL OR updated_at = $7) RETURNING *",
        )
        .bind(id)
        .bind(self.prescription_request_id)
        .bind(&self.allow_brand_substitution)
        .bind(&self.allow_generic_substitution)
        .bind(&self.allow_dosage_adjustment)
        .bind(&self.substitution_notes)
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
    pub prescription_request_id: PatchValue<Uuid>,
    #[serde(default)]
    pub allow_brand_substitution: PatchValue<String>,
    #[serde(default)]
    pub allow_generic_substitution: PatchValue<String>,
    #[serde(default)]
    pub allow_dosage_adjustment: PatchValue<String>,
    #[serde(default)]
    pub substitution_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            prescription_request_id: self.prescription_request_id.apply(current.prescription_request_id),
            allow_brand_substitution: self.allow_brand_substitution.apply(current.allow_brand_substitution),
            allow_generic_substitution: self.allow_generic_substitution.apply(current.allow_generic_substitution),
            allow_dosage_adjustment: self.allow_dosage_adjustment.apply(current.allow_dosage_adjustment),
            substitution_notes: self.substitution_notes.apply(current.substitution_notes),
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
        .prefix("api/prescription-request/prescription_substitution_options/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
