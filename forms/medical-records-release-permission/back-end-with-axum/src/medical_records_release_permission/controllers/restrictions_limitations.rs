#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::restrictions_limitations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub release_form_id: Uuid,
    pub exclude_hiv: String,
    pub exclude_substance_abuse: String,
    pub exclude_mental_health: String,
    pub exclude_genetic_info: String,
    pub exclude_sti: String,
    #[validate(length(max = TEXT_MAX))]
    pub additional_restrictions: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO restrictions_limitations (release_form_id, exclude_hiv, \
            exclude_substance_abuse, exclude_mental_health, exclude_genetic_info, \
            exclude_sti, additional_restrictions) VALUES ($1, $2, $3, $4, $5, $6, $7) \
            RETURNING *",
        )
        .bind(self.release_form_id)
        .bind(&self.exclude_hiv)
        .bind(&self.exclude_substance_abuse)
        .bind(&self.exclude_mental_health)
        .bind(&self.exclude_genetic_info)
        .bind(&self.exclude_sti)
        .bind(&self.additional_restrictions)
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
            "UPDATE restrictions_limitations SET release_form_id = $2, exclude_hiv = $3, \
            exclude_substance_abuse = $4, exclude_mental_health = $5, \
            exclude_genetic_info = $6, exclude_sti = $7, additional_restrictions = $8, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($9::timestamptz IS NULL OR updated_at = $9) RETURNING *",
        )
        .bind(id)
        .bind(self.release_form_id)
        .bind(&self.exclude_hiv)
        .bind(&self.exclude_substance_abuse)
        .bind(&self.exclude_mental_health)
        .bind(&self.exclude_genetic_info)
        .bind(&self.exclude_sti)
        .bind(&self.additional_restrictions)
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
    pub exclude_hiv: PatchValue<String>,
    #[serde(default)]
    pub exclude_substance_abuse: PatchValue<String>,
    #[serde(default)]
    pub exclude_mental_health: PatchValue<String>,
    #[serde(default)]
    pub exclude_genetic_info: PatchValue<String>,
    #[serde(default)]
    pub exclude_sti: PatchValue<String>,
    #[serde(default)]
    pub additional_restrictions: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            release_form_id: self.release_form_id.apply(current.release_form_id),
            exclude_hiv: self.exclude_hiv.apply(current.exclude_hiv),
            exclude_substance_abuse: self.exclude_substance_abuse.apply(current.exclude_substance_abuse),
            exclude_mental_health: self.exclude_mental_health.apply(current.exclude_mental_health),
            exclude_genetic_info: self.exclude_genetic_info.apply(current.exclude_genetic_info),
            exclude_sti: self.exclude_sti.apply(current.exclude_sti),
            additional_restrictions: self.additional_restrictions.apply(current.additional_restrictions),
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
        .prefix("api/medical-records-release-permission/restrictions_limitations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
