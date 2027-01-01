//! Agile consulting scorecard for hiring help grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::agile_consulting_scorecard_for_hiring_help_grades::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Score total.
    pub score_total: Option<i32>,
    /// Manifesto subtotal.
    pub manifesto_subtotal: Option<i32>,
    /// Principles subtotal.
    pub principles_subtotal: Option<i32>,
    /// Computed band.
    pub computed_band: String,
    /// Final band.
    pub final_band: String,
    /// Override reason.
    pub override_reason: String,
    /// Recommendation.
    pub recommendation: String,
    /// Recommended focus areas.
    #[validate(length(max = TEXT_MAX))]
    pub recommended_focus_areas: String,
    /// Review notes.
    #[validate(length(max = TEXT_MAX))]
    pub review_notes: String,
    /// Signed by.
    pub signed_by: String,
    /// Signed at.
    pub signed_at: Option<DateTimeWithTimeZone>,
    /// Graded at.
    pub graded_at: DateTimeWithTimeZone,
    /// Agile consulting scorecard for hiring help id.
    pub agile_consulting_scorecard_id: Uuid,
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
            "INSERT INTO agile_consulting_scorecard_for_hiring_help_grades (score_total, \
            manifesto_subtotal, principles_subtotal, computed_band, final_band, \
            override_reason, recommendation, recommended_focus_areas, review_notes, \
            signed_by, signed_at, graded_at, agile_consulting_scorecard_id, provisional, \
            missing_items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, \
            $13, COALESCE($14, FALSE), COALESCE($15, '[]')) RETURNING *",
        )
        .bind(self.score_total)
        .bind(self.manifesto_subtotal)
        .bind(self.principles_subtotal)
        .bind(&self.computed_band)
        .bind(&self.final_band)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.recommended_focus_areas)
        .bind(&self.review_notes)
        .bind(&self.signed_by)
        .bind(self.signed_at)
        .bind(self.graded_at)
        .bind(self.agile_consulting_scorecard_id)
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
            "UPDATE agile_consulting_scorecard_for_hiring_help_grades SET score_total = \
            $2, manifesto_subtotal = $3, principles_subtotal = $4, computed_band = $5, \
            final_band = $6, override_reason = $7, recommendation = $8, \
            recommended_focus_areas = $9, review_notes = $10, signed_by = $11, signed_at \
            = $12, graded_at = $13, agile_consulting_scorecard_id = $14, provisional = \
            COALESCE($15, provisional), missing_items = COALESCE($16, missing_items), \
            updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($17::timestamptz IS NULL OR updated_at = $17) RETURNING *",
        )
        .bind(id)
        .bind(self.score_total)
        .bind(self.manifesto_subtotal)
        .bind(self.principles_subtotal)
        .bind(&self.computed_band)
        .bind(&self.final_band)
        .bind(&self.override_reason)
        .bind(&self.recommendation)
        .bind(&self.recommended_focus_areas)
        .bind(&self.review_notes)
        .bind(&self.signed_by)
        .bind(self.signed_at)
        .bind(self.graded_at)
        .bind(self.agile_consulting_scorecard_id)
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
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub score_total: PatchNullable<i32>,
    #[serde(default)]
    pub manifesto_subtotal: PatchNullable<i32>,
    #[serde(default)]
    pub principles_subtotal: PatchNullable<i32>,
    #[serde(default)]
    pub computed_band: PatchValue<String>,
    #[serde(default)]
    pub final_band: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub recommendation: PatchValue<String>,
    #[serde(default)]
    pub recommended_focus_areas: PatchValue<String>,
    #[serde(default)]
    pub review_notes: PatchValue<String>,
    #[serde(default)]
    pub signed_by: PatchValue<String>,
    #[serde(default)]
    pub signed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub graded_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub agile_consulting_scorecard_id: PatchValue<Uuid>,
    #[serde(default)]
    pub provisional: PatchValue<bool>,
    #[serde(default)]
    pub missing_items: PatchValue<serde_json::Value>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            score_total: self.score_total.apply(current.score_total),
            manifesto_subtotal: self.manifesto_subtotal.apply(current.manifesto_subtotal),
            principles_subtotal: self.principles_subtotal.apply(current.principles_subtotal),
            computed_band: self.computed_band.apply(current.computed_band),
            final_band: self.final_band.apply(current.final_band),
            override_reason: self.override_reason.apply(current.override_reason),
            recommendation: self.recommendation.apply(current.recommendation),
            recommended_focus_areas: self.recommended_focus_areas.apply(current.recommended_focus_areas),
            review_notes: self.review_notes.apply(current.review_notes),
            signed_by: self.signed_by.apply(current.signed_by),
            signed_at: self.signed_at.apply(current.signed_at),
            graded_at: self.graded_at.apply(current.graded_at),
            agile_consulting_scorecard_id: self.agile_consulting_scorecard_id.apply(current.agile_consulting_scorecard_id),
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

/// Update.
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
        .prefix("api/agile-consulting-scorecard-for-hiring-help/agile_consulting_scorecard_for_hiring_help_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
