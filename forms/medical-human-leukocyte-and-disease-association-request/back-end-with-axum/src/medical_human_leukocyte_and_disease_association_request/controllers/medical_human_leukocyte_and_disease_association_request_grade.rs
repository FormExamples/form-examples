//! Medical human leukocyte and disease association request grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::medical_human_leukocyte_and_disease_association_request_grades::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Request id.
    pub request_id: Uuid,
    /// Appropriateness score.
    pub appropriateness_score: Option<i32>,
    /// Appropriateness band.
    pub appropriateness_band: String,
    /// Identity safety band.
    pub identity_safety_band: String,
    /// Completeness percent.
    pub completeness_percent: Option<i32>,
    /// Triage tier.
    pub triage_tier: String,
    /// Target timeframe.
    pub target_timeframe: String,
    /// Required samples summary.
    pub required_samples_summary: String,
    /// Recommendation.
    pub recommendation: String,
    /// Clinician notes.
    pub clinician_notes: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Provisional.
    #[serde(default)]
    pub provisional: Option<bool>,
    /// Missing items.
    #[serde(default)]
    pub missing_items: Option<serde_json::Value>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO medical_human_leukocyte_and_disease_association_request_grades \
            (request_id, appropriateness_score, appropriateness_band, \
            identity_safety_band, completeness_percent, triage_tier, target_timeframe, \
            required_samples_summary, recommendation, clinician_notes, signed_at, \
            graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11, $12, COALESCE($13, FALSE), COALESCE($14, '[]')) RETURNING \
            *",
        )
        .bind(self.request_id)
        .bind(self.appropriateness_score)
        .bind(&self.appropriateness_band)
        .bind(&self.identity_safety_band)
        .bind(self.completeness_percent)
        .bind(&self.triage_tier)
        .bind(&self.target_timeframe)
        .bind(&self.required_samples_summary)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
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
            "UPDATE medical_human_leukocyte_and_disease_association_request_grades SET \
            request_id = $2, appropriateness_score = $3, appropriateness_band = $4, \
            identity_safety_band = $5, completeness_percent = $6, triage_tier = $7, \
            target_timeframe = $8, required_samples_summary = $9, recommendation = $10, \
            clinician_notes = $11, signed_at = $12, graded_at = $13, provisional = \
            COALESCE($14, provisional), missing_items = COALESCE($15, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($16::timestamptz IS NULL OR updated_at = $16) RETURNING *",
        )
        .bind(id)
        .bind(self.request_id)
        .bind(self.appropriateness_score)
        .bind(&self.appropriateness_band)
        .bind(&self.identity_safety_band)
        .bind(self.completeness_percent)
        .bind(&self.triage_tier)
        .bind(&self.target_timeframe)
        .bind(&self.required_samples_summary)
        .bind(&self.recommendation)
        .bind(&self.clinician_notes)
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

/// List.
#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

/// Add.
#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub request_id: PatchValue<Uuid>,
    #[serde(default)]
    pub appropriateness_score: PatchNullable<i32>,
    #[serde(default)]
    pub appropriateness_band: PatchValue<String>,
    #[serde(default)]
    pub identity_safety_band: PatchValue<String>,
    #[serde(default)]
    pub completeness_percent: PatchNullable<i32>,
    #[serde(default)]
    pub triage_tier: PatchValue<String>,
    #[serde(default)]
    pub target_timeframe: PatchValue<String>,
    #[serde(default)]
    pub required_samples_summary: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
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
            request_id: self.request_id.apply(current.request_id),
            appropriateness_score: self.appropriateness_score.apply(current.appropriateness_score),
            appropriateness_band: self.appropriateness_band.apply(current.appropriateness_band),
            identity_safety_band: self.identity_safety_band.apply(current.identity_safety_band),
            completeness_percent: self.completeness_percent.apply(current.completeness_percent),
            triage_tier: self.triage_tier.apply(current.triage_tier),
            target_timeframe: self.target_timeframe.apply(current.target_timeframe),
            required_samples_summary: self.required_samples_summary.apply(current.required_samples_summary),
            recommendation: self.recommendation.apply(current.recommendation),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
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
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

/// Update.
#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

/// Remove.
#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

/// Get one.
#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

/// Routes.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/medical-human-leukocyte-and-disease-association-request/medical_human_leukocyte_and_disease_association_request_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
