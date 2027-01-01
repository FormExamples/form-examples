#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medications::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    #[validate(length(max = TEXT_MAX))]
    pub international_nonproprietary_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub brand_name: String,
    #[validate(length(max = TEXT_MAX))]
    pub kind: String,
    #[validate(length(max = TEXT_MAX))]
    pub hold_class: String,
    pub hold_required: bool,
    pub default_hold_start_before_days: Option<i32>,
    pub default_restart_after_days: Option<i32>,
    #[validate(length(max = TEXT_MAX))]
    pub perioperative_hold_guidance: String,
    #[validate(length(max = TEXT_MAX))]
    pub description: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medications (international_nonproprietary_name, brand_name, \
            kind, hold_class, hold_required, default_hold_start_before_days, \
            default_restart_after_days, perioperative_hold_guidance, description) VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        )
        .bind(&self.international_nonproprietary_name)
        .bind(&self.brand_name)
        .bind(&self.kind)
        .bind(&self.hold_class)
        .bind(self.hold_required)
        .bind(self.default_hold_start_before_days)
        .bind(self.default_restart_after_days)
        .bind(&self.perioperative_hold_guidance)
        .bind(&self.description)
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
            "UPDATE medications SET international_nonproprietary_name = $2, brand_name = \
            $3, kind = $4, hold_class = $5, hold_required = $6, \
            default_hold_start_before_days = $7, default_restart_after_days = $8, \
            perioperative_hold_guidance = $9, description = $10, updated_at = now() \
            WHERE id = $1 AND deleted_at IS NULL AND ($11::timestamptz IS NULL OR updated_at = $11) RETURNING *",
        )
        .bind(id)
        .bind(&self.international_nonproprietary_name)
        .bind(&self.brand_name)
        .bind(&self.kind)
        .bind(&self.hold_class)
        .bind(self.hold_required)
        .bind(self.default_hold_start_before_days)
        .bind(self.default_restart_after_days)
        .bind(&self.perioperative_hold_guidance)
        .bind(&self.description)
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
    pub international_nonproprietary_name: PatchValue<String>,
    #[serde(default)]
    pub brand_name: PatchValue<String>,
    #[serde(default)]
    pub kind: PatchValue<String>,
    #[serde(default)]
    pub hold_class: PatchValue<String>,
    #[serde(default)]
    pub hold_required: PatchValue<bool>,
    #[serde(default)]
    pub default_hold_start_before_days: PatchNullable<i32>,
    #[serde(default)]
    pub default_restart_after_days: PatchNullable<i32>,
    #[serde(default)]
    pub perioperative_hold_guidance: PatchValue<String>,
    #[serde(default)]
    pub description: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            international_nonproprietary_name: self.international_nonproprietary_name.apply(current.international_nonproprietary_name),
            brand_name: self.brand_name.apply(current.brand_name),
            kind: self.kind.apply(current.kind),
            hold_class: self.hold_class.apply(current.hold_class),
            hold_required: self.hold_required.apply(current.hold_required),
            default_hold_start_before_days: self.default_hold_start_before_days.apply(current.default_hold_start_before_days),
            default_restart_after_days: self.default_restart_after_days.apply(current.default_restart_after_days),
            perioperative_hold_guidance: self.perioperative_hold_guidance.apply(current.perioperative_hold_guidance),
            description: self.description.apply(current.description),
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
        .prefix("api/perioperative-optimization/medications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
