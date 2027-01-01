#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::health_screening_questionnaire_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub health_screening_questionnaire_id: Uuid,
    pub parq_plus_clearance: String,
    pub audit_c_score: Option<i32>,
    pub audit_c_band: String,
    pub computed_risk_band: String,
    pub final_risk_band: String,
    pub computed_recommendation: String,
    pub final_recommendation: String,
    pub override_reason: String,
    #[validate(length(max = TEXT_MAX))]
    pub notes: String,
    pub signed_by_name: String,
    pub signed_at: Option<DateTimeWithTimeZone>,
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
            "INSERT INTO health_screening_questionnaire_grades \
            (health_screening_questionnaire_id, parq_plus_clearance, audit_c_score, \
            audit_c_band, computed_risk_band, final_risk_band, computed_recommendation, \
            final_recommendation, override_reason, notes, signed_by_name, signed_at, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11, $12, $13, COALESCE($14, FALSE), COALESCE($15, '[]')) \
            RETURNING *",
        )
        .bind(self.health_screening_questionnaire_id)
        .bind(&self.parq_plus_clearance)
        .bind(self.audit_c_score)
        .bind(&self.audit_c_band)
        .bind(&self.computed_risk_band)
        .bind(&self.final_risk_band)
        .bind(&self.computed_recommendation)
        .bind(&self.final_recommendation)
        .bind(&self.override_reason)
        .bind(&self.notes)
        .bind(&self.signed_by_name)
        .bind(self.signed_at)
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
            "UPDATE health_screening_questionnaire_grades SET \
            health_screening_questionnaire_id = $2, parq_plus_clearance = $3, \
            audit_c_score = $4, audit_c_band = $5, computed_risk_band = $6, \
            final_risk_band = $7, computed_recommendation = $8, final_recommendation = \
            $9, override_reason = $10, notes = $11, signed_by_name = $12, signed_at = \
            $13, graded_at = $14, provisional = COALESCE($15, provisional), \
            missing_items = COALESCE($16, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.health_screening_questionnaire_id)
        .bind(&self.parq_plus_clearance)
        .bind(self.audit_c_score)
        .bind(&self.audit_c_band)
        .bind(&self.computed_risk_band)
        .bind(&self.final_risk_band)
        .bind(&self.computed_recommendation)
        .bind(&self.final_recommendation)
        .bind(&self.override_reason)
        .bind(&self.notes)
        .bind(&self.signed_by_name)
        .bind(self.signed_at)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub health_screening_questionnaire_id: PatchValue<Uuid>,
    #[serde(default)]
    pub parq_plus_clearance: PatchValue<String>,
    #[serde(default)]
    pub audit_c_score: PatchNullable<i32>,
    #[serde(default)]
    pub audit_c_band: PatchValue<String>,
    #[serde(default)]
    pub computed_risk_band: PatchValue<String>,
    #[serde(default)]
    pub final_risk_band: PatchValue<String>,
    #[serde(default)]
    pub computed_recommendation: PatchValue<String>,
    #[serde(default)]
    pub final_recommendation: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by_name: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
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
            health_screening_questionnaire_id: self.health_screening_questionnaire_id.apply(current.health_screening_questionnaire_id),
            parq_plus_clearance: self.parq_plus_clearance.apply(current.parq_plus_clearance),
            audit_c_score: self.audit_c_score.apply(current.audit_c_score),
            audit_c_band: self.audit_c_band.apply(current.audit_c_band),
            computed_risk_band: self.computed_risk_band.apply(current.computed_risk_band),
            final_risk_band: self.final_risk_band.apply(current.final_risk_band),
            computed_recommendation: self.computed_recommendation.apply(current.computed_recommendation),
            final_recommendation: self.final_recommendation.apply(current.final_recommendation),
            override_reason: self.override_reason.apply(current.override_reason),
            notes: self.notes.apply(current.notes),
            signed_by_name: self.signed_by_name.apply(current.signed_by_name),
            signed_at: self.signed_at.apply(current.signed_at),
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
        .prefix("api/health-screening-questionnaire/health_screening_questionnaire_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
