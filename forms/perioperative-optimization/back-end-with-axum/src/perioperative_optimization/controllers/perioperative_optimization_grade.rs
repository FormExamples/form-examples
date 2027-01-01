#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::perioperative_optimization_grades::Model;
use crate::support::validation::{TEXT_MAX, plausible_date, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub perioperative_optimization_id: Uuid,
    pub weeks_to_surgery: Option<i32>,
    pub gating_applied: bool,
    pub must_score: Option<i32>,
    pub must_risk: String,
    pub audit_c_score: Option<i32>,
    pub stop_bang_score: Option<i32>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub duke_activity_status_index: Option<f64>,
    pub clinical_frailty_scale: Option<i32>,
    pub fried_phenotype_score: Option<i32>,
    pub fried_frailty_category: String,
    pub domains_optimized: Option<i32>,
    pub domains_in_progress: Option<i32>,
    pub domains_action_required: Option<i32>,
    pub domains_insufficient_time: Option<i32>,
    pub computed_readiness: String,
    pub final_readiness: String,
    pub override_reason: String,
    pub gate_decision: String,
    #[validate(custom(function = "plausible_date"))]
    pub recommended_earliest_surgery_date: Option<Date>,
    #[validate(length(max = TEXT_MAX))]
    pub clinician_notes: String,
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
            "INSERT INTO perioperative_optimization_grades \
            (perioperative_optimization_id, weeks_to_surgery, gating_applied, \
            must_score, must_risk, audit_c_score, stop_bang_score, \
            duke_activity_status_index, clinical_frailty_scale, fried_phenotype_score, \
            fried_frailty_category, domains_optimized, domains_in_progress, \
            domains_action_required, domains_insufficient_time, computed_readiness, \
            final_readiness, override_reason, gate_decision, \
            recommended_earliest_surgery_date, clinician_notes, signed_by_name, \
            signed_at, graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, \
            $21, $22, $23, $24, COALESCE($25, FALSE), COALESCE($26, '[]')) RETURNING *",
        )
        .bind(self.perioperative_optimization_id)
        .bind(self.weeks_to_surgery)
        .bind(self.gating_applied)
        .bind(self.must_score)
        .bind(&self.must_risk)
        .bind(self.audit_c_score)
        .bind(self.stop_bang_score)
        .bind(self.duke_activity_status_index)
        .bind(self.clinical_frailty_scale)
        .bind(self.fried_phenotype_score)
        .bind(&self.fried_frailty_category)
        .bind(self.domains_optimized)
        .bind(self.domains_in_progress)
        .bind(self.domains_action_required)
        .bind(self.domains_insufficient_time)
        .bind(&self.computed_readiness)
        .bind(&self.final_readiness)
        .bind(&self.override_reason)
        .bind(&self.gate_decision)
        .bind(self.recommended_earliest_surgery_date)
        .bind(&self.clinician_notes)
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
            "UPDATE perioperative_optimization_grades SET perioperative_optimization_id = \
            $2, weeks_to_surgery = $3, gating_applied = $4, must_score = $5, must_risk = \
            $6, audit_c_score = $7, stop_bang_score = $8, duke_activity_status_index = \
            $9, clinical_frailty_scale = $10, fried_phenotype_score = $11, \
            fried_frailty_category = $12, domains_optimized = $13, domains_in_progress = \
            $14, domains_action_required = $15, domains_insufficient_time = $16, \
            computed_readiness = $17, final_readiness = $18, override_reason = $19, \
            gate_decision = $20, recommended_earliest_surgery_date = $21, \
            clinician_notes = $22, signed_by_name = $23, signed_at = $24, graded_at = \
            $25, provisional = COALESCE($26, provisional), missing_items = COALESCE($27, \
            missing_items), updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($28::timestamptz IS NULL OR updated_at = $28) \
            RETURNING *",
        )
        .bind(id)
        .bind(self.perioperative_optimization_id)
        .bind(self.weeks_to_surgery)
        .bind(self.gating_applied)
        .bind(self.must_score)
        .bind(&self.must_risk)
        .bind(self.audit_c_score)
        .bind(self.stop_bang_score)
        .bind(self.duke_activity_status_index)
        .bind(self.clinical_frailty_scale)
        .bind(self.fried_phenotype_score)
        .bind(&self.fried_frailty_category)
        .bind(self.domains_optimized)
        .bind(self.domains_in_progress)
        .bind(self.domains_action_required)
        .bind(self.domains_insufficient_time)
        .bind(&self.computed_readiness)
        .bind(&self.final_readiness)
        .bind(&self.override_reason)
        .bind(&self.gate_decision)
        .bind(self.recommended_earliest_surgery_date)
        .bind(&self.clinician_notes)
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
    pub perioperative_optimization_id: PatchValue<Uuid>,
    #[serde(default)]
    pub weeks_to_surgery: PatchNullable<i32>,
    #[serde(default)]
    pub gating_applied: PatchValue<bool>,
    #[serde(default)]
    pub must_score: PatchNullable<i32>,
    #[serde(default)]
    pub must_risk: PatchValue<String>,
    #[serde(default)]
    pub audit_c_score: PatchNullable<i32>,
    #[serde(default)]
    pub stop_bang_score: PatchNullable<i32>,
    #[serde(default)]
    pub duke_activity_status_index: PatchNullable<f64>,
    #[serde(default)]
    pub clinical_frailty_scale: PatchNullable<i32>,
    #[serde(default)]
    pub fried_phenotype_score: PatchNullable<i32>,
    #[serde(default)]
    pub fried_frailty_category: PatchValue<String>,
    #[serde(default)]
    pub domains_optimized: PatchNullable<i32>,
    #[serde(default)]
    pub domains_in_progress: PatchNullable<i32>,
    #[serde(default)]
    pub domains_action_required: PatchNullable<i32>,
    #[serde(default)]
    pub domains_insufficient_time: PatchNullable<i32>,
    #[serde(default)]
    pub computed_readiness: PatchValue<String>,
    #[serde(default)]
    pub final_readiness: PatchValue<String>,
    #[serde(default)]
    pub override_reason: PatchValue<String>,
    #[serde(default)]
    pub gate_decision: PatchValue<String>,
    #[serde(default)]
    pub recommended_earliest_surgery_date: PatchNullable<Date>,
    #[serde(default)]
    pub clinician_notes: PatchValue<String>,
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
            perioperative_optimization_id: self.perioperative_optimization_id.apply(current.perioperative_optimization_id),
            weeks_to_surgery: self.weeks_to_surgery.apply(current.weeks_to_surgery),
            gating_applied: self.gating_applied.apply(current.gating_applied),
            must_score: self.must_score.apply(current.must_score),
            must_risk: self.must_risk.apply(current.must_risk),
            audit_c_score: self.audit_c_score.apply(current.audit_c_score),
            stop_bang_score: self.stop_bang_score.apply(current.stop_bang_score),
            duke_activity_status_index: self.duke_activity_status_index.apply(current.duke_activity_status_index),
            clinical_frailty_scale: self.clinical_frailty_scale.apply(current.clinical_frailty_scale),
            fried_phenotype_score: self.fried_phenotype_score.apply(current.fried_phenotype_score),
            fried_frailty_category: self.fried_frailty_category.apply(current.fried_frailty_category),
            domains_optimized: self.domains_optimized.apply(current.domains_optimized),
            domains_in_progress: self.domains_in_progress.apply(current.domains_in_progress),
            domains_action_required: self.domains_action_required.apply(current.domains_action_required),
            domains_insufficient_time: self.domains_insufficient_time.apply(current.domains_insufficient_time),
            computed_readiness: self.computed_readiness.apply(current.computed_readiness),
            final_readiness: self.final_readiness.apply(current.final_readiness),
            override_reason: self.override_reason.apply(current.override_reason),
            gate_decision: self.gate_decision.apply(current.gate_decision),
            recommended_earliest_surgery_date: self.recommended_earliest_surgery_date.apply(current.recommended_earliest_surgery_date),
            clinician_notes: self.clinician_notes.apply(current.clinician_notes),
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
        .prefix("api/perioperative-optimization/perioperative_optimization_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
