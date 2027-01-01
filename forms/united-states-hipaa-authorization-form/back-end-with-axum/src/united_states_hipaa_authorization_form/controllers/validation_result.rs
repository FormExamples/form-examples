#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::validation_results::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub hipaa_authorization_id: Uuid,
    pub validity_status: String,
    pub completeness_score: i32,
    pub completeness_status: String,
    pub validated_at: Option<DateTimeWithTimeZone>,
    pub validator_version: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO validation_results (hipaa_authorization_id, validity_status, \
            completeness_score, completeness_status, validated_at, validator_version) \
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.hipaa_authorization_id)
        .bind(&self.validity_status)
        .bind(self.completeness_score)
        .bind(&self.completeness_status)
        .bind(self.validated_at)
        .bind(&self.validator_version)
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
            "UPDATE validation_results SET hipaa_authorization_id = $2, validity_status = \
            $3, completeness_score = $4, completeness_status = $5, validated_at = $6, \
            validator_version = $7, updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.hipaa_authorization_id)
        .bind(&self.validity_status)
        .bind(self.completeness_score)
        .bind(&self.completeness_status)
        .bind(self.validated_at)
        .bind(&self.validator_version)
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
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub hipaa_authorization_id: PatchValue<Uuid>,
    #[serde(default)]
    pub validity_status: PatchValue<String>,
    #[serde(default)]
    pub completeness_score: PatchValue<i32>,
    #[serde(default)]
    pub completeness_status: PatchValue<String>,
    #[serde(default)]
    pub validated_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub validator_version: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            hipaa_authorization_id: self.hipaa_authorization_id.apply(current.hipaa_authorization_id),
            validity_status: self.validity_status.apply(current.validity_status),
            completeness_score: self.completeness_score.apply(current.completeness_score),
            completeness_status: self.completeness_status.apply(current.completeness_status),
            validated_at: self.validated_at.apply(current.validated_at),
            validator_version: self.validator_version.apply(current.validator_version),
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
        .prefix("api/united-states-hipaa-authorization-form/validation_results/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
