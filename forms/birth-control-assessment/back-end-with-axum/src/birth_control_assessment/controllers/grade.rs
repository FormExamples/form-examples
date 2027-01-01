#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub mec_category_coc: String,
    pub mec_category_pop: String,
    pub mec_category_implant: String,
    pub mec_category_injection: String,
    pub mec_category_iud: String,
    pub mec_category_ius: String,
    pub overall_risk_level: String,
    pub graded_at: DateTimeWithTimeZone,
    #[serde(default)]
    pub provisional: Option<bool>,
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO grades (assessment_id, mec_category_coc, mec_category_pop, \
            mec_category_implant, mec_category_injection, mec_category_iud, \
            mec_category_ius, overall_risk_level, graded_at, provisional, missing_items) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, FALSE), \
            COALESCE($11, '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(&self.mec_category_coc)
        .bind(&self.mec_category_pop)
        .bind(&self.mec_category_implant)
        .bind(&self.mec_category_injection)
        .bind(&self.mec_category_iud)
        .bind(&self.mec_category_ius)
        .bind(&self.overall_risk_level)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
            "UPDATE grades SET assessment_id = $2, mec_category_coc = $3, \
            mec_category_pop = $4, mec_category_implant = $5, mec_category_injection = \
            $6, mec_category_iud = $7, mec_category_ius = $8, overall_risk_level = $9, \
            graded_at = $10, provisional = COALESCE($11, provisional), missing_items = \
            COALESCE($12, missing_items), updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($13::timestamptz IS NULL OR updated_at = $13) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(&self.mec_category_coc)
        .bind(&self.mec_category_pop)
        .bind(&self.mec_category_implant)
        .bind(&self.mec_category_injection)
        .bind(&self.mec_category_iud)
        .bind(&self.mec_category_ius)
        .bind(&self.overall_risk_level)
        .bind(self.graded_at)
        .bind(self.provisional)
        .bind(&self.missing_items)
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
    pub assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub mec_category_coc: PatchValue<String>,
    #[serde(default)]
    pub mec_category_pop: PatchValue<String>,
    #[serde(default)]
    pub mec_category_implant: PatchValue<String>,
    #[serde(default)]
    pub mec_category_injection: PatchValue<String>,
    #[serde(default)]
    pub mec_category_iud: PatchValue<String>,
    #[serde(default)]
    pub mec_category_ius: PatchValue<String>,
    #[serde(default)]
    pub overall_risk_level: PatchValue<String>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            mec_category_coc: self.mec_category_coc.apply(current.mec_category_coc),
            mec_category_pop: self.mec_category_pop.apply(current.mec_category_pop),
            mec_category_implant: self.mec_category_implant.apply(current.mec_category_implant),
            mec_category_injection: self.mec_category_injection.apply(current.mec_category_injection),
            mec_category_iud: self.mec_category_iud.apply(current.mec_category_iud),
            mec_category_ius: self.mec_category_ius.apply(current.mec_category_ius),
            overall_risk_level: self.overall_risk_level.apply(current.overall_risk_level),
            graded_at: self.graded_at.apply(current.graded_at),
            provisional: Some(self.provisional.apply(current.provisional)),
            missing_items: Some(self.missing_items.apply(current.missing_items)),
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
        .prefix("api/birth-control-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
