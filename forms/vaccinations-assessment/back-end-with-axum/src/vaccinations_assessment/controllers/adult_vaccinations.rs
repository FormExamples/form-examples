#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::adult_vaccinations::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub assessment_id: Uuid,
    pub td_ipv_booster: Option<i32>,
    pub hpv: Option<i32>,
    pub meningitis_acwy: Option<i32>,
    pub influenza_annual: Option<i32>,
    pub covid19: Option<i32>,
    pub shingles: Option<i32>,
    pub pneumococcal_ppv: Option<i32>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO adult_vaccinations (assessment_id, td_ipv_booster, hpv, \
            meningitis_acwy, influenza_annual, covid19, shingles, pneumococcal_ppv) \
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        )
        .bind(self.assessment_id)
        .bind(self.td_ipv_booster)
        .bind(self.hpv)
        .bind(self.meningitis_acwy)
        .bind(self.influenza_annual)
        .bind(self.covid19)
        .bind(self.shingles)
        .bind(self.pneumococcal_ppv)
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
            "UPDATE adult_vaccinations SET assessment_id = $2, td_ipv_booster = $3, hpv = \
            $4, meningitis_acwy = $5, influenza_annual = $6, covid19 = $7, shingles = \
            $8, pneumococcal_ppv = $9, updated_at = now() WHERE id = $1 AND deleted_at \
            IS NULL AND ($10::timestamptz IS NULL OR updated_at = $10) RETURNING *",
        )
        .bind(id)
        .bind(self.assessment_id)
        .bind(self.td_ipv_booster)
        .bind(self.hpv)
        .bind(self.meningitis_acwy)
        .bind(self.influenza_annual)
        .bind(self.covid19)
        .bind(self.shingles)
        .bind(self.pneumococcal_ppv)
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
    pub td_ipv_booster: PatchNullable<i32>,
    #[serde(default)]
    pub hpv: PatchNullable<i32>,
    #[serde(default)]
    pub meningitis_acwy: PatchNullable<i32>,
    #[serde(default)]
    pub influenza_annual: PatchNullable<i32>,
    #[serde(default)]
    pub covid19: PatchNullable<i32>,
    #[serde(default)]
    pub shingles: PatchNullable<i32>,
    #[serde(default)]
    pub pneumococcal_ppv: PatchNullable<i32>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            assessment_id: self.assessment_id.apply(current.assessment_id),
            td_ipv_booster: self.td_ipv_booster.apply(current.td_ipv_booster),
            hpv: self.hpv.apply(current.hpv),
            meningitis_acwy: self.meningitis_acwy.apply(current.meningitis_acwy),
            influenza_annual: self.influenza_annual.apply(current.influenza_annual),
            covid19: self.covid19.apply(current.covid19),
            shingles: self.shingles.apply(current.shingles),
            pneumococcal_ppv: self.pneumococcal_ppv.apply(current.pneumococcal_ppv),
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
        .prefix("api/vaccinations-assessment/adult_vaccinations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
