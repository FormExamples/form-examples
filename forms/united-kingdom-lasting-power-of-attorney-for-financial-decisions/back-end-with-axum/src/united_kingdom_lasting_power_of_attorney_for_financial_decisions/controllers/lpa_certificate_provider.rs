//! Lpa certificate provider module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::lpa_certificate_providers::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Lpa id.
    pub lpa_id: Uuid,
    /// Person id.
    pub person_id: Uuid,
    /// Knows donor as.
    #[validate(length(max = TEXT_MAX))]
    pub knows_donor_as: String,
    /// Is over eighteen.
    pub is_over_eighteen: bool,
    /// Read lpa.
    pub read_lpa: bool,
    /// No restrictions on acting.
    pub no_restrictions_on_acting: bool,
    /// Eligibility confirmation at.
    pub eligibility_confirmation_at: Option<DateTimeWithTimeZone>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO lpa_certificate_providers (lpa_id, person_id, knows_donor_as, \
            is_over_eighteen, read_lpa, no_restrictions_on_acting, \
            eligibility_confirmation_at) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        )
        .bind(self.lpa_id)
        .bind(self.person_id)
        .bind(&self.knows_donor_as)
        .bind(self.is_over_eighteen)
        .bind(self.read_lpa)
        .bind(self.no_restrictions_on_acting)
        .bind(self.eligibility_confirmation_at)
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
            "UPDATE lpa_certificate_providers SET lpa_id = $2, person_id = $3, \
            knows_donor_as = $4, is_over_eighteen = $5, read_lpa = $6, \
            no_restrictions_on_acting = $7, eligibility_confirmation_at = $8, updated_at \
            = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.lpa_id)
        .bind(self.person_id)
        .bind(&self.knows_donor_as)
        .bind(self.is_over_eighteen)
        .bind(self.read_lpa)
        .bind(self.no_restrictions_on_acting)
        .bind(self.eligibility_confirmation_at)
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
    pub person_id: PatchValue<Uuid>,
    #[serde(default)]
    pub knows_donor_as: PatchValue<String>,
    #[serde(default)]
    pub is_over_eighteen: PatchValue<bool>,
    #[serde(default)]
    pub read_lpa: PatchValue<bool>,
    #[serde(default)]
    pub no_restrictions_on_acting: PatchValue<bool>,
    #[serde(default)]
    pub eligibility_confirmation_at: PatchNullable<DateTimeWithTimeZone>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            lpa_id: self.lpa_id.apply(current.lpa_id),
            person_id: self.person_id.apply(current.person_id),
            knows_donor_as: self.knows_donor_as.apply(current.knows_donor_as),
            is_over_eighteen: self.is_over_eighteen.apply(current.is_over_eighteen),
            read_lpa: self.read_lpa.apply(current.read_lpa),
            no_restrictions_on_acting: self.no_restrictions_on_acting.apply(current.no_restrictions_on_acting),
            eligibility_confirmation_at: self.eligibility_confirmation_at.apply(current.eligibility_confirmation_at),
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
        .prefix("api/united-kingdom-lasting-power-of-attorney-for-financial-decisions/lpa_certificate_providers/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
