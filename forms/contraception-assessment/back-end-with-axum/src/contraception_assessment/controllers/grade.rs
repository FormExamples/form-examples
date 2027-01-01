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
    pub overall_highest_ukmec_category: Option<i32>,
    pub ukmec_cocp: Option<i32>,
    pub ukmec_pop: Option<i32>,
    pub ukmec_patch: Option<i32>,
    pub ukmec_ring: Option<i32>,
    pub ukmec_injection: Option<i32>,
    pub ukmec_implant: Option<i32>,
    pub ukmec_cu_iud: Option<i32>,
    pub ukmec_lng_ius: Option<i32>,
    pub ukmec_condom_male: Option<i32>,
    pub ukmec_condom_female: Option<i32>,
    pub ukmec_diaphragm: Option<i32>,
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
            "INSERT INTO grades (assessment_id, overall_highest_ukmec_category, \
            ukmec_cocp, ukmec_pop, ukmec_patch, ukmec_ring, ukmec_injection, \
            ukmec_implant, ukmec_cu_iud, ukmec_lng_ius, ukmec_condom_male, \
            ukmec_condom_female, ukmec_diaphragm, graded_at, provisional, missing_items) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, \
            COALESCE($15, FALSE), COALESCE($16, '[]')) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.overall_highest_ukmec_category)
        .bind(self.ukmec_cocp)
        .bind(self.ukmec_pop)
        .bind(self.ukmec_patch)
        .bind(self.ukmec_ring)
        .bind(self.ukmec_injection)
        .bind(self.ukmec_implant)
        .bind(self.ukmec_cu_iud)
        .bind(self.ukmec_lng_ius)
        .bind(self.ukmec_condom_male)
        .bind(self.ukmec_condom_female)
        .bind(self.ukmec_diaphragm)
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
            "UPDATE grades SET assessment_id = $2, overall_highest_ukmec_category = $3, \
            ukmec_cocp = $4, ukmec_pop = $5, ukmec_patch = $6, ukmec_ring = $7, \
            ukmec_injection = $8, ukmec_implant = $9, ukmec_cu_iud = $10, ukmec_lng_ius \
            = $11, ukmec_condom_male = $12, ukmec_condom_female = $13, ukmec_diaphragm = \
            $14, graded_at = $15, provisional = COALESCE($16, provisional), \
            missing_items = COALESCE($17, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($18::timestamptz IS NULL OR updated_at = $18) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.overall_highest_ukmec_category)
        .bind(self.ukmec_cocp)
        .bind(self.ukmec_pop)
        .bind(self.ukmec_patch)
        .bind(self.ukmec_ring)
        .bind(self.ukmec_injection)
        .bind(self.ukmec_implant)
        .bind(self.ukmec_cu_iud)
        .bind(self.ukmec_lng_ius)
        .bind(self.ukmec_condom_male)
        .bind(self.ukmec_condom_female)
        .bind(self.ukmec_diaphragm)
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
    pub overall_highest_ukmec_category: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_cocp: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_pop: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_patch: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_ring: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_injection: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_implant: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_cu_iud: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_lng_ius: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_condom_male: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_condom_female: PatchNullable<i32>,
    #[serde(default)]
    pub ukmec_diaphragm: PatchNullable<i32>,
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
            overall_highest_ukmec_category: self.overall_highest_ukmec_category.apply(current.overall_highest_ukmec_category),
            ukmec_cocp: self.ukmec_cocp.apply(current.ukmec_cocp),
            ukmec_pop: self.ukmec_pop.apply(current.ukmec_pop),
            ukmec_patch: self.ukmec_patch.apply(current.ukmec_patch),
            ukmec_ring: self.ukmec_ring.apply(current.ukmec_ring),
            ukmec_injection: self.ukmec_injection.apply(current.ukmec_injection),
            ukmec_implant: self.ukmec_implant.apply(current.ukmec_implant),
            ukmec_cu_iud: self.ukmec_cu_iud.apply(current.ukmec_cu_iud),
            ukmec_lng_ius: self.ukmec_lng_ius.apply(current.ukmec_lng_ius),
            ukmec_condom_male: self.ukmec_condom_male.apply(current.ukmec_condom_male),
            ukmec_condom_female: self.ukmec_condom_female.apply(current.ukmec_condom_female),
            ukmec_diaphragm: self.ukmec_diaphragm.apply(current.ukmec_diaphragm),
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
        .prefix("api/contraception-assessment/grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
