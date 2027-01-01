#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::sequential_organ_failure_assessment_grades::Model;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub sequential_organ_failure_assessment_id: Uuid,
    pub respiration_score: Option<i32>,
    pub coagulation_score: Option<i32>,
    pub liver_score: Option<i32>,
    pub cardiovascular_score: Option<i32>,
    pub cns_score: Option<i32>,
    pub renal_score: Option<i32>,
    pub total_score: Option<i32>,
    pub delta_sofa: Option<i32>,
    pub mortality_band: String,
    pub sepsis3: Option<bool>,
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
            "INSERT INTO sequential_organ_failure_assessment_grades \
            (sequential_organ_failure_assessment_id, respiration_score, \
            coagulation_score, liver_score, cardiovascular_score, cns_score, \
            renal_score, total_score, delta_sofa, mortality_band, sepsis3, graded_at, \
            provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
            $11, $12, COALESCE($13, FALSE), COALESCE($14, '[]')) RETURNING *",
        )
        .bind(self.sequential_organ_failure_assessment_id)
        .bind(self.respiration_score)
        .bind(self.coagulation_score)
        .bind(self.liver_score)
        .bind(self.cardiovascular_score)
        .bind(self.cns_score)
        .bind(self.renal_score)
        .bind(self.total_score)
        .bind(self.delta_sofa)
        .bind(&self.mortality_band)
        .bind(self.sepsis3)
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
            "UPDATE sequential_organ_failure_assessment_grades SET \
            sequential_organ_failure_assessment_id = $2, respiration_score = $3, \
            coagulation_score = $4, liver_score = $5, cardiovascular_score = $6, \
            cns_score = $7, renal_score = $8, total_score = $9, delta_sofa = $10, \
            mortality_band = $11, sepsis3 = $12, graded_at = $13, provisional = \
            COALESCE($14, provisional), missing_items = COALESCE($15, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(self.sequential_organ_failure_assessment_id)
        .bind(self.respiration_score)
        .bind(self.coagulation_score)
        .bind(self.liver_score)
        .bind(self.cardiovascular_score)
        .bind(self.cns_score)
        .bind(self.renal_score)
        .bind(self.total_score)
        .bind(self.delta_sofa)
        .bind(&self.mortality_band)
        .bind(self.sepsis3)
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
    pub sequential_organ_failure_assessment_id: PatchValue<Uuid>,
    #[serde(default)]
    pub respiration_score: PatchNullable<i32>,
    #[serde(default)]
    pub coagulation_score: PatchNullable<i32>,
    #[serde(default)]
    pub liver_score: PatchNullable<i32>,
    #[serde(default)]
    pub cardiovascular_score: PatchNullable<i32>,
    #[serde(default)]
    pub cns_score: PatchNullable<i32>,
    #[serde(default)]
    pub renal_score: PatchNullable<i32>,
    #[serde(default)]
    pub total_score: PatchNullable<i32>,
    #[serde(default)]
    pub delta_sofa: PatchNullable<i32>,
    #[serde(default)]
    pub mortality_band: PatchValue<String>,
    #[serde(default)]
    pub sepsis3: PatchNullable<bool>,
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
            sequential_organ_failure_assessment_id: self.sequential_organ_failure_assessment_id.apply(current.sequential_organ_failure_assessment_id),
            respiration_score: self.respiration_score.apply(current.respiration_score),
            coagulation_score: self.coagulation_score.apply(current.coagulation_score),
            liver_score: self.liver_score.apply(current.liver_score),
            cardiovascular_score: self.cardiovascular_score.apply(current.cardiovascular_score),
            cns_score: self.cns_score.apply(current.cns_score),
            renal_score: self.renal_score.apply(current.renal_score),
            total_score: self.total_score.apply(current.total_score),
            delta_sofa: self.delta_sofa.apply(current.delta_sofa),
            mortality_band: self.mortality_band.apply(current.mortality_band),
            sepsis3: self.sepsis3.apply(current.sepsis3),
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
        .prefix("api/sequential-organ-failure-assessment/sequential_organ_failure_assessment_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
