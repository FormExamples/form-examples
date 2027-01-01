#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::patient_rights::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub release_form_id: Uuid,
    pub acknowledged_right_to_revoke: String,
    pub acknowledged_no_charge_for_access: String,
    pub acknowledged_data_protection: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO patient_rights (release_form_id, acknowledged_right_to_revoke, \
            acknowledged_no_charge_for_access, acknowledged_data_protection) VALUES ($1, \
            $2, $3, $4) RETURNING *",
        )
        .bind(self.release_form_id)
        .bind(&self.acknowledged_right_to_revoke)
        .bind(&self.acknowledged_no_charge_for_access)
        .bind(&self.acknowledged_data_protection)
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
            "UPDATE patient_rights SET release_form_id = $2, acknowledged_right_to_revoke \
            = $3, acknowledged_no_charge_for_access = $4, acknowledged_data_protection = \
            $5, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($6::timestamptz IS NULL OR updated_at = $6) RETURNING *",
        )
        .bind(id)
        .bind(self.release_form_id)
        .bind(&self.acknowledged_right_to_revoke)
        .bind(&self.acknowledged_no_charge_for_access)
        .bind(&self.acknowledged_data_protection)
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
    pub release_form_id: PatchValue<Uuid>,
    #[serde(default)]
    pub acknowledged_right_to_revoke: PatchValue<String>,
    #[serde(default)]
    pub acknowledged_no_charge_for_access: PatchValue<String>,
    #[serde(default)]
    pub acknowledged_data_protection: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            release_form_id: self.release_form_id.apply(current.release_form_id),
            acknowledged_right_to_revoke: self.acknowledged_right_to_revoke.apply(current.acknowledged_right_to_revoke),
            acknowledged_no_charge_for_access: self.acknowledged_no_charge_for_access.apply(current.acknowledged_no_charge_for_access),
            acknowledged_data_protection: self.acknowledged_data_protection.apply(current.acknowledged_data_protection),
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
        .prefix("api/medical-records-release-permission/patient_rights/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
