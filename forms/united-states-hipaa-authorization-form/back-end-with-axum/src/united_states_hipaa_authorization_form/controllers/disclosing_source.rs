#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::disclosing_sources::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub hipaa_authorization_id: Uuid,
    pub identification_mode: String,
    #[validate(length(max = TEXT_MAX))]
    pub specific_persons_or_organizations: String,
    #[validate(length(max = TEXT_MAX))]
    pub class_description: String,
    pub is_va_facility: String,
    pub is_part_2_program: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO disclosing_sources (hipaa_authorization_id, identification_mode, \
            specific_persons_or_organizations, class_description, is_va_facility, \
            is_part_2_program) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        )
        .bind(self.hipaa_authorization_id)
        .bind(&self.identification_mode)
        .bind(&self.specific_persons_or_organizations)
        .bind(&self.class_description)
        .bind(&self.is_va_facility)
        .bind(&self.is_part_2_program)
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
            "UPDATE disclosing_sources SET hipaa_authorization_id = $2, \
            identification_mode = $3, specific_persons_or_organizations = $4, \
            class_description = $5, is_va_facility = $6, is_part_2_program = $7, \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($8::timestamptz IS NULL OR updated_at = $8) RETURNING *",
        )
        .bind(id)
        .bind(self.hipaa_authorization_id)
        .bind(&self.identification_mode)
        .bind(&self.specific_persons_or_organizations)
        .bind(&self.class_description)
        .bind(&self.is_va_facility)
        .bind(&self.is_part_2_program)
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
    pub hipaa_authorization_id: PatchValue<Uuid>,
    #[serde(default)]
    pub identification_mode: PatchValue<String>,
    #[serde(default)]
    pub specific_persons_or_organizations: PatchValue<String>,
    #[serde(default)]
    pub class_description: PatchValue<String>,
    #[serde(default)]
    pub is_va_facility: PatchValue<String>,
    #[serde(default)]
    pub is_part_2_program: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            hipaa_authorization_id: self.hipaa_authorization_id.apply(current.hipaa_authorization_id),
            identification_mode: self.identification_mode.apply(current.identification_mode),
            specific_persons_or_organizations: self.specific_persons_or_organizations.apply(current.specific_persons_or_organizations),
            class_description: self.class_description.apply(current.class_description),
            is_va_facility: self.is_va_facility.apply(current.is_va_facility),
            is_part_2_program: self.is_part_2_program.apply(current.is_part_2_program),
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
        .prefix("api/united-states-hipaa-authorization-form/disclosing_sources/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
