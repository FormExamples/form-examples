//! Uk NHS digital technology assessment criteria grade module.

#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::uk_nhs_digital_technology_assessment_criteria_grades::Model;

/// Params.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    /// Uk NHS digital technology assessment criteria ID.
    pub uk_nhs_digital_technology_assessment_criteria_id: Uuid,
    /// Outcome.
    pub outcome: String,
    /// Mandatory total.
    pub mandatory_total: i32,
    /// Mandatory met.
    pub mandatory_met: i32,
    /// Advisory total.
    pub advisory_total: i32,
    /// Advisory met.
    pub advisory_met: i32,
    /// Section a result.
    pub section_a_result: String,
    /// Section b result.
    pub section_b_result: String,
    /// Section c result.
    pub section_c_result: String,
    /// Section d result.
    pub section_d_result: String,
    /// Section e result.
    pub section_e_result: String,
    /// Section f result.
    pub section_f_result: String,
    /// Section g result.
    pub section_g_result: String,
    /// Assessor override reason.
    pub assessor_override_reason: String,
    /// Final outcome.
    pub final_outcome: String,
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
            "INSERT INTO uk_nhs_digital_technology_assessment_criteria_grades \
            (uk_nhs_digital_technology_assessment_criteria_id, outcome, mandatory_total, \
            mandatory_met, advisory_total, advisory_met, section_a_result, \
            section_b_result, section_c_result, section_d_result, section_e_result, \
            section_f_result, section_g_result, assessor_override_reason, final_outcome, \
            signed_at, graded_at, provisional, missing_items) VALUES ($1, $2, $3, $4, \
            $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, COALESCE($18, \
            FALSE), COALESCE($19, '[]')) RETURNING *",
        )
        .bind(self.uk_nhs_digital_technology_assessment_criteria_id)
        .bind(&self.outcome)
        .bind(self.mandatory_total)
        .bind(self.mandatory_met)
        .bind(self.advisory_total)
        .bind(self.advisory_met)
        .bind(&self.section_a_result)
        .bind(&self.section_b_result)
        .bind(&self.section_c_result)
        .bind(&self.section_d_result)
        .bind(&self.section_e_result)
        .bind(&self.section_f_result)
        .bind(&self.section_g_result)
        .bind(&self.assessor_override_reason)
        .bind(&self.final_outcome)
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
            "UPDATE uk_nhs_digital_technology_assessment_criteria_grades SET \
            uk_nhs_digital_technology_assessment_criteria_id = $2, outcome = $3, \
            mandatory_total = $4, mandatory_met = $5, advisory_total = $6, advisory_met \
            = $7, section_a_result = $8, section_b_result = $9, section_c_result = $10, \
            section_d_result = $11, section_e_result = $12, section_f_result = $13, \
            section_g_result = $14, assessor_override_reason = $15, final_outcome = $16, \
            signed_at = $17, graded_at = $18, provisional = COALESCE($19, provisional), \
            missing_items = COALESCE($20, missing_items), updated_at = now() WHERE id = \
            $1 AND deleted_at IS NULL AND ($21::timestamptz IS NULL OR updated_at = $21) RETURNING *",
        )
        .bind(id)
        .bind(self.uk_nhs_digital_technology_assessment_criteria_id)
        .bind(&self.outcome)
        .bind(self.mandatory_total)
        .bind(self.mandatory_met)
        .bind(self.advisory_total)
        .bind(self.advisory_met)
        .bind(&self.section_a_result)
        .bind(&self.section_b_result)
        .bind(&self.section_c_result)
        .bind(&self.section_d_result)
        .bind(&self.section_e_result)
        .bind(&self.section_f_result)
        .bind(&self.section_g_result)
        .bind(&self.assessor_override_reason)
        .bind(&self.final_outcome)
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
    pub uk_nhs_digital_technology_assessment_criteria_id: PatchValue<Uuid>,
    #[serde(default)]
    pub outcome: PatchValue<String>,
    #[serde(default)]
    pub mandatory_total: PatchValue<i32>,
    #[serde(default)]
    pub mandatory_met: PatchValue<i32>,
    #[serde(default)]
    pub advisory_total: PatchValue<i32>,
    #[serde(default)]
    pub advisory_met: PatchValue<i32>,
    #[serde(default)]
    pub section_a_result: PatchValue<String>,
    #[serde(default)]
    pub section_b_result: PatchValue<String>,
    #[serde(default)]
    pub section_c_result: PatchValue<String>,
    #[serde(default)]
    pub section_d_result: PatchValue<String>,
    #[serde(default)]
    pub section_e_result: PatchValue<String>,
    #[serde(default)]
    pub section_f_result: PatchValue<String>,
    #[serde(default)]
    pub section_g_result: PatchValue<String>,
    #[serde(default)]
    pub assessor_override_reason: PatchValue<String>,
    #[serde(default)]
    pub final_outcome: PatchValue<String>,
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
            uk_nhs_digital_technology_assessment_criteria_id: self.uk_nhs_digital_technology_assessment_criteria_id.apply(current.uk_nhs_digital_technology_assessment_criteria_id),
            outcome: self.outcome.apply(current.outcome),
            mandatory_total: self.mandatory_total.apply(current.mandatory_total),
            mandatory_met: self.mandatory_met.apply(current.mandatory_met),
            advisory_total: self.advisory_total.apply(current.advisory_total),
            advisory_met: self.advisory_met.apply(current.advisory_met),
            section_a_result: self.section_a_result.apply(current.section_a_result),
            section_b_result: self.section_b_result.apply(current.section_b_result),
            section_c_result: self.section_c_result.apply(current.section_c_result),
            section_d_result: self.section_d_result.apply(current.section_d_result),
            section_e_result: self.section_e_result.apply(current.section_e_result),
            section_f_result: self.section_f_result.apply(current.section_f_result),
            section_g_result: self.section_g_result.apply(current.section_g_result),
            assessor_override_reason: self.assessor_override_reason.apply(current.assessor_override_reason),
            final_outcome: self.final_outcome.apply(current.final_outcome),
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
        .prefix("api/uk-nhs-digital-technology-assessment-criteria/uk_nhs_digital_technology_assessment_criteria_grades/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
