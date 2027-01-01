#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::issue_trackers::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub reporter_id: Uuid,
    pub status: String,
    pub reported_at: DateTimeWithTimeZone,
    pub discovered_at: Option<DateTimeWithTimeZone>,
    pub started_at: Option<DateTimeWithTimeZone>,
    pub resolved_at: Option<DateTimeWithTimeZone>,
    pub issue_category: String,
    pub environment: String,
    pub system_name: String,
    pub component: String,
    pub customer_or_project_tag: String,
    pub external_reference: String,
    pub cc_summary: String,
    #[validate(length(max = TEXT_MAX))]
    pub cc_long_description: String,
    pub cc_reported_by_name: String,
    pub cc_reported_via: String,
    pub pt_discoverer_name: String,
    pub pt_affected_users_count: Option<i32>,
    pub pt_affected_user_groups: String,
    pub pt_assignees: String,
    pub pt_stakeholders_to_inform: String,
    pub pt_observers: String,
    #[validate(length(max = TEXT_MAX))]
    pub sx_external_signals: String,
    pub sx_alert_ids: String,
    #[validate(length(max = TEXT_MAX))]
    pub sx_error_messages: String,
    pub sx_screenshots_url: String,
    pub sx_logs_url: String,
    pub sx_first_observed_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub fx_broken_components: String,
    pub fx_failed_services: String,
    pub fx_stuck_processes: String,
    pub fx_hardware_faults: String,
    pub fx_data_corruption: String,
    pub hx_related_issues: String,
    pub hx_prior_occurrences: Option<i32>,
    pub hx_recent_change_url: String,
    #[validate(length(max = TEXT_MAX))]
    pub hx_references: String,
    #[validate(length(max = TEXT_MAX))]
    pub hx_timeline: String,
    #[validate(length(max = TEXT_MAX))]
    pub ix_hypotheses: String,
    #[validate(length(max = TEXT_MAX))]
    pub ix_repro_steps: String,
    #[validate(length(max = TEXT_MAX))]
    pub ix_diagnostic_queries: String,
    pub ix_tests_run: String,
    #[validate(length(max = TEXT_MAX))]
    pub ix_blocking_unknowns: String,
    #[validate(length(max = TEXT_MAX))]
    pub dx_root_cause: String,
    #[validate(length(max = TEXT_MAX))]
    pub dx_contributing_causes: String,
    pub dx_scope: String,
    pub dx_confirmed: String,
    #[validate(length(max = TEXT_MAX))]
    pub tx_mitigation_steps: String,
    #[validate(length(max = TEXT_MAX))]
    pub tx_fix_plan: String,
    #[validate(length(max = TEXT_MAX))]
    pub tx_workaround: String,
    #[validate(length(max = TEXT_MAX))]
    pub tx_rollback_plan: String,
    pub tx_communication_plan: String,
    pub px_expected_resolution_at: Option<DateTimeWithTimeZone>,
    #[validate(length(max = TEXT_MAX))]
    pub px_residual_risk: String,
    #[validate(length(max = TEXT_MAX))]
    pub px_monitoring_plan: String,
    pub px_recurrence_likelihood: String,
    #[validate(length(max = TEXT_MAX))]
    pub px_lessons_learned: String,
    pub score_by_priority_rank: Option<i32>,
    pub score_by_severity_of_impact: Option<i32>,
    pub score_by_magnitude_of_damage: Option<i32>,
    pub score_by_harm_grade: Option<i32>,
    pub score_by_failure_condition: String,
    pub score_by_moscow_requirement: Option<i32>,
    #[validate(range(min = -999.99, max = 999.99))]
    pub score_by_frequency_percent: Option<f64>,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO issue_trackers (reporter_id, status, reported_at, discovered_at, \
            started_at, resolved_at, issue_category, environment, system_name, \
            component, customer_or_project_tag, external_reference, cc_summary, \
            cc_long_description, cc_reported_by_name, cc_reported_via, \
            pt_discoverer_name, pt_affected_users_count, pt_affected_user_groups, \
            pt_assignees, pt_stakeholders_to_inform, pt_observers, sx_external_signals, \
            sx_alert_ids, sx_error_messages, sx_screenshots_url, sx_logs_url, \
            sx_first_observed_at, fx_broken_components, fx_failed_services, \
            fx_stuck_processes, fx_hardware_faults, fx_data_corruption, \
            hx_related_issues, hx_prior_occurrences, hx_recent_change_url, \
            hx_references, hx_timeline, ix_hypotheses, ix_repro_steps, \
            ix_diagnostic_queries, ix_tests_run, ix_blocking_unknowns, dx_root_cause, \
            dx_contributing_causes, dx_scope, dx_confirmed, tx_mitigation_steps, \
            tx_fix_plan, tx_workaround, tx_rollback_plan, tx_communication_plan, \
            px_expected_resolution_at, px_residual_risk, px_monitoring_plan, \
            px_recurrence_likelihood, px_lessons_learned, score_by_priority_rank, \
            score_by_severity_of_impact, score_by_magnitude_of_damage, \
            score_by_harm_grade, score_by_failure_condition, \
            score_by_moscow_requirement, score_by_frequency_percent) VALUES ($1, $2, $3, \
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, \
            $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, \
            $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, \
            $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64) \
            RETURNING *",
        )
        .bind(self.reporter_id)
        .bind(&self.status)
        .bind(self.reported_at)
        .bind(self.discovered_at)
        .bind(self.started_at)
        .bind(self.resolved_at)
        .bind(&self.issue_category)
        .bind(&self.environment)
        .bind(&self.system_name)
        .bind(&self.component)
        .bind(&self.customer_or_project_tag)
        .bind(&self.external_reference)
        .bind(&self.cc_summary)
        .bind(&self.cc_long_description)
        .bind(&self.cc_reported_by_name)
        .bind(&self.cc_reported_via)
        .bind(&self.pt_discoverer_name)
        .bind(self.pt_affected_users_count)
        .bind(&self.pt_affected_user_groups)
        .bind(&self.pt_assignees)
        .bind(&self.pt_stakeholders_to_inform)
        .bind(&self.pt_observers)
        .bind(&self.sx_external_signals)
        .bind(&self.sx_alert_ids)
        .bind(&self.sx_error_messages)
        .bind(&self.sx_screenshots_url)
        .bind(&self.sx_logs_url)
        .bind(self.sx_first_observed_at)
        .bind(&self.fx_broken_components)
        .bind(&self.fx_failed_services)
        .bind(&self.fx_stuck_processes)
        .bind(&self.fx_hardware_faults)
        .bind(&self.fx_data_corruption)
        .bind(&self.hx_related_issues)
        .bind(self.hx_prior_occurrences)
        .bind(&self.hx_recent_change_url)
        .bind(&self.hx_references)
        .bind(&self.hx_timeline)
        .bind(&self.ix_hypotheses)
        .bind(&self.ix_repro_steps)
        .bind(&self.ix_diagnostic_queries)
        .bind(&self.ix_tests_run)
        .bind(&self.ix_blocking_unknowns)
        .bind(&self.dx_root_cause)
        .bind(&self.dx_contributing_causes)
        .bind(&self.dx_scope)
        .bind(&self.dx_confirmed)
        .bind(&self.tx_mitigation_steps)
        .bind(&self.tx_fix_plan)
        .bind(&self.tx_workaround)
        .bind(&self.tx_rollback_plan)
        .bind(&self.tx_communication_plan)
        .bind(self.px_expected_resolution_at)
        .bind(&self.px_residual_risk)
        .bind(&self.px_monitoring_plan)
        .bind(&self.px_recurrence_likelihood)
        .bind(&self.px_lessons_learned)
        .bind(self.score_by_priority_rank)
        .bind(self.score_by_severity_of_impact)
        .bind(self.score_by_magnitude_of_damage)
        .bind(self.score_by_harm_grade)
        .bind(&self.score_by_failure_condition)
        .bind(self.score_by_moscow_requirement)
        .bind(self.score_by_frequency_percent)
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
            "UPDATE issue_trackers SET reporter_id = $2, status = $3, reported_at = $4, \
            discovered_at = $5, started_at = $6, resolved_at = $7, issue_category = $8, \
            environment = $9, system_name = $10, component = $11, \
            customer_or_project_tag = $12, external_reference = $13, cc_summary = $14, \
            cc_long_description = $15, cc_reported_by_name = $16, cc_reported_via = $17, \
            pt_discoverer_name = $18, pt_affected_users_count = $19, \
            pt_affected_user_groups = $20, pt_assignees = $21, pt_stakeholders_to_inform \
            = $22, pt_observers = $23, sx_external_signals = $24, sx_alert_ids = $25, \
            sx_error_messages = $26, sx_screenshots_url = $27, sx_logs_url = $28, \
            sx_first_observed_at = $29, fx_broken_components = $30, fx_failed_services = \
            $31, fx_stuck_processes = $32, fx_hardware_faults = $33, fx_data_corruption \
            = $34, hx_related_issues = $35, hx_prior_occurrences = $36, \
            hx_recent_change_url = $37, hx_references = $38, hx_timeline = $39, \
            ix_hypotheses = $40, ix_repro_steps = $41, ix_diagnostic_queries = $42, \
            ix_tests_run = $43, ix_blocking_unknowns = $44, dx_root_cause = $45, \
            dx_contributing_causes = $46, dx_scope = $47, dx_confirmed = $48, \
            tx_mitigation_steps = $49, tx_fix_plan = $50, tx_workaround = $51, \
            tx_rollback_plan = $52, tx_communication_plan = $53, \
            px_expected_resolution_at = $54, px_residual_risk = $55, px_monitoring_plan \
            = $56, px_recurrence_likelihood = $57, px_lessons_learned = $58, \
            score_by_priority_rank = $59, score_by_severity_of_impact = $60, \
            score_by_magnitude_of_damage = $61, score_by_harm_grade = $62, \
            score_by_failure_condition = $63, score_by_moscow_requirement = $64, \
            score_by_frequency_percent = $65, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($66::timestamptz IS NULL OR updated_at = $66) RETURNING *",
        )
        .bind(id)
        .bind(self.reporter_id)
        .bind(&self.status)
        .bind(self.reported_at)
        .bind(self.discovered_at)
        .bind(self.started_at)
        .bind(self.resolved_at)
        .bind(&self.issue_category)
        .bind(&self.environment)
        .bind(&self.system_name)
        .bind(&self.component)
        .bind(&self.customer_or_project_tag)
        .bind(&self.external_reference)
        .bind(&self.cc_summary)
        .bind(&self.cc_long_description)
        .bind(&self.cc_reported_by_name)
        .bind(&self.cc_reported_via)
        .bind(&self.pt_discoverer_name)
        .bind(self.pt_affected_users_count)
        .bind(&self.pt_affected_user_groups)
        .bind(&self.pt_assignees)
        .bind(&self.pt_stakeholders_to_inform)
        .bind(&self.pt_observers)
        .bind(&self.sx_external_signals)
        .bind(&self.sx_alert_ids)
        .bind(&self.sx_error_messages)
        .bind(&self.sx_screenshots_url)
        .bind(&self.sx_logs_url)
        .bind(self.sx_first_observed_at)
        .bind(&self.fx_broken_components)
        .bind(&self.fx_failed_services)
        .bind(&self.fx_stuck_processes)
        .bind(&self.fx_hardware_faults)
        .bind(&self.fx_data_corruption)
        .bind(&self.hx_related_issues)
        .bind(self.hx_prior_occurrences)
        .bind(&self.hx_recent_change_url)
        .bind(&self.hx_references)
        .bind(&self.hx_timeline)
        .bind(&self.ix_hypotheses)
        .bind(&self.ix_repro_steps)
        .bind(&self.ix_diagnostic_queries)
        .bind(&self.ix_tests_run)
        .bind(&self.ix_blocking_unknowns)
        .bind(&self.dx_root_cause)
        .bind(&self.dx_contributing_causes)
        .bind(&self.dx_scope)
        .bind(&self.dx_confirmed)
        .bind(&self.tx_mitigation_steps)
        .bind(&self.tx_fix_plan)
        .bind(&self.tx_workaround)
        .bind(&self.tx_rollback_plan)
        .bind(&self.tx_communication_plan)
        .bind(self.px_expected_resolution_at)
        .bind(&self.px_residual_risk)
        .bind(&self.px_monitoring_plan)
        .bind(&self.px_recurrence_likelihood)
        .bind(&self.px_lessons_learned)
        .bind(self.score_by_priority_rank)
        .bind(self.score_by_severity_of_impact)
        .bind(self.score_by_magnitude_of_damage)
        .bind(self.score_by_harm_grade)
        .bind(&self.score_by_failure_condition)
        .bind(self.score_by_moscow_requirement)
        .bind(self.score_by_frequency_percent)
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
    pub reporter_id: PatchValue<Uuid>,
    #[serde(default)]
    pub status: PatchValue<String>,
    #[serde(default)]
    pub reported_at: PatchValue<DateTimeWithTimeZone>,
    #[serde(default)]
    pub discovered_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub started_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub resolved_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub issue_category: PatchValue<String>,
    #[serde(default)]
    pub environment: PatchValue<String>,
    #[serde(default)]
    pub system_name: PatchValue<String>,
    #[serde(default)]
    pub component: PatchValue<String>,
    #[serde(default)]
    pub customer_or_project_tag: PatchValue<String>,
    #[serde(default)]
    pub external_reference: PatchValue<String>,
    #[serde(default)]
    pub cc_summary: PatchValue<String>,
    #[serde(default)]
    pub cc_long_description: PatchValue<String>,
    #[serde(default)]
    pub cc_reported_by_name: PatchValue<String>,
    #[serde(default)]
    pub cc_reported_via: PatchValue<String>,
    #[serde(default)]
    pub pt_discoverer_name: PatchValue<String>,
    #[serde(default)]
    pub pt_affected_users_count: PatchNullable<i32>,
    #[serde(default)]
    pub pt_affected_user_groups: PatchValue<String>,
    #[serde(default)]
    pub pt_assignees: PatchValue<String>,
    #[serde(default)]
    pub pt_stakeholders_to_inform: PatchValue<String>,
    #[serde(default)]
    pub pt_observers: PatchValue<String>,
    #[serde(default)]
    pub sx_external_signals: PatchValue<String>,
    #[serde(default)]
    pub sx_alert_ids: PatchValue<String>,
    #[serde(default)]
    pub sx_error_messages: PatchValue<String>,
    #[serde(default)]
    pub sx_screenshots_url: PatchValue<String>,
    #[serde(default)]
    pub sx_logs_url: PatchValue<String>,
    #[serde(default)]
    pub sx_first_observed_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub fx_broken_components: PatchValue<String>,
    #[serde(default)]
    pub fx_failed_services: PatchValue<String>,
    #[serde(default)]
    pub fx_stuck_processes: PatchValue<String>,
    #[serde(default)]
    pub fx_hardware_faults: PatchValue<String>,
    #[serde(default)]
    pub fx_data_corruption: PatchValue<String>,
    #[serde(default)]
    pub hx_related_issues: PatchValue<String>,
    #[serde(default)]
    pub hx_prior_occurrences: PatchNullable<i32>,
    #[serde(default)]
    pub hx_recent_change_url: PatchValue<String>,
    #[serde(default)]
    pub hx_references: PatchValue<String>,
    #[serde(default)]
    pub hx_timeline: PatchValue<String>,
    #[serde(default)]
    pub ix_hypotheses: PatchValue<String>,
    #[serde(default)]
    pub ix_repro_steps: PatchValue<String>,
    #[serde(default)]
    pub ix_diagnostic_queries: PatchValue<String>,
    #[serde(default)]
    pub ix_tests_run: PatchValue<String>,
    #[serde(default)]
    pub ix_blocking_unknowns: PatchValue<String>,
    #[serde(default)]
    pub dx_root_cause: PatchValue<String>,
    #[serde(default)]
    pub dx_contributing_causes: PatchValue<String>,
    #[serde(default)]
    pub dx_scope: PatchValue<String>,
    #[serde(default)]
    pub dx_confirmed: PatchValue<String>,
    #[serde(default)]
    pub tx_mitigation_steps: PatchValue<String>,
    #[serde(default)]
    pub tx_fix_plan: PatchValue<String>,
    #[serde(default)]
    pub tx_workaround: PatchValue<String>,
    #[serde(default)]
    pub tx_rollback_plan: PatchValue<String>,
    #[serde(default)]
    pub tx_communication_plan: PatchValue<String>,
    #[serde(default)]
    pub px_expected_resolution_at: PatchNullable<DateTimeWithTimeZone>,
    #[serde(default)]
    pub px_residual_risk: PatchValue<String>,
    #[serde(default)]
    pub px_monitoring_plan: PatchValue<String>,
    #[serde(default)]
    pub px_recurrence_likelihood: PatchValue<String>,
    #[serde(default)]
    pub px_lessons_learned: PatchValue<String>,
    #[serde(default)]
    pub score_by_priority_rank: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_severity_of_impact: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_magnitude_of_damage: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_harm_grade: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_failure_condition: PatchValue<String>,
    #[serde(default)]
    pub score_by_moscow_requirement: PatchNullable<i32>,
    #[serde(default)]
    pub score_by_frequency_percent: PatchNullable<f64>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            reporter_id: self.reporter_id.apply(current.reporter_id),
            status: self.status.apply(current.status),
            reported_at: self.reported_at.apply(current.reported_at),
            discovered_at: self.discovered_at.apply(current.discovered_at),
            started_at: self.started_at.apply(current.started_at),
            resolved_at: self.resolved_at.apply(current.resolved_at),
            issue_category: self.issue_category.apply(current.issue_category),
            environment: self.environment.apply(current.environment),
            system_name: self.system_name.apply(current.system_name),
            component: self.component.apply(current.component),
            customer_or_project_tag: self.customer_or_project_tag.apply(current.customer_or_project_tag),
            external_reference: self.external_reference.apply(current.external_reference),
            cc_summary: self.cc_summary.apply(current.cc_summary),
            cc_long_description: self.cc_long_description.apply(current.cc_long_description),
            cc_reported_by_name: self.cc_reported_by_name.apply(current.cc_reported_by_name),
            cc_reported_via: self.cc_reported_via.apply(current.cc_reported_via),
            pt_discoverer_name: self.pt_discoverer_name.apply(current.pt_discoverer_name),
            pt_affected_users_count: self.pt_affected_users_count.apply(current.pt_affected_users_count),
            pt_affected_user_groups: self.pt_affected_user_groups.apply(current.pt_affected_user_groups),
            pt_assignees: self.pt_assignees.apply(current.pt_assignees),
            pt_stakeholders_to_inform: self.pt_stakeholders_to_inform.apply(current.pt_stakeholders_to_inform),
            pt_observers: self.pt_observers.apply(current.pt_observers),
            sx_external_signals: self.sx_external_signals.apply(current.sx_external_signals),
            sx_alert_ids: self.sx_alert_ids.apply(current.sx_alert_ids),
            sx_error_messages: self.sx_error_messages.apply(current.sx_error_messages),
            sx_screenshots_url: self.sx_screenshots_url.apply(current.sx_screenshots_url),
            sx_logs_url: self.sx_logs_url.apply(current.sx_logs_url),
            sx_first_observed_at: self.sx_first_observed_at.apply(current.sx_first_observed_at),
            fx_broken_components: self.fx_broken_components.apply(current.fx_broken_components),
            fx_failed_services: self.fx_failed_services.apply(current.fx_failed_services),
            fx_stuck_processes: self.fx_stuck_processes.apply(current.fx_stuck_processes),
            fx_hardware_faults: self.fx_hardware_faults.apply(current.fx_hardware_faults),
            fx_data_corruption: self.fx_data_corruption.apply(current.fx_data_corruption),
            hx_related_issues: self.hx_related_issues.apply(current.hx_related_issues),
            hx_prior_occurrences: self.hx_prior_occurrences.apply(current.hx_prior_occurrences),
            hx_recent_change_url: self.hx_recent_change_url.apply(current.hx_recent_change_url),
            hx_references: self.hx_references.apply(current.hx_references),
            hx_timeline: self.hx_timeline.apply(current.hx_timeline),
            ix_hypotheses: self.ix_hypotheses.apply(current.ix_hypotheses),
            ix_repro_steps: self.ix_repro_steps.apply(current.ix_repro_steps),
            ix_diagnostic_queries: self.ix_diagnostic_queries.apply(current.ix_diagnostic_queries),
            ix_tests_run: self.ix_tests_run.apply(current.ix_tests_run),
            ix_blocking_unknowns: self.ix_blocking_unknowns.apply(current.ix_blocking_unknowns),
            dx_root_cause: self.dx_root_cause.apply(current.dx_root_cause),
            dx_contributing_causes: self.dx_contributing_causes.apply(current.dx_contributing_causes),
            dx_scope: self.dx_scope.apply(current.dx_scope),
            dx_confirmed: self.dx_confirmed.apply(current.dx_confirmed),
            tx_mitigation_steps: self.tx_mitigation_steps.apply(current.tx_mitigation_steps),
            tx_fix_plan: self.tx_fix_plan.apply(current.tx_fix_plan),
            tx_workaround: self.tx_workaround.apply(current.tx_workaround),
            tx_rollback_plan: self.tx_rollback_plan.apply(current.tx_rollback_plan),
            tx_communication_plan: self.tx_communication_plan.apply(current.tx_communication_plan),
            px_expected_resolution_at: self.px_expected_resolution_at.apply(current.px_expected_resolution_at),
            px_residual_risk: self.px_residual_risk.apply(current.px_residual_risk),
            px_monitoring_plan: self.px_monitoring_plan.apply(current.px_monitoring_plan),
            px_recurrence_likelihood: self.px_recurrence_likelihood.apply(current.px_recurrence_likelihood),
            px_lessons_learned: self.px_lessons_learned.apply(current.px_lessons_learned),
            score_by_priority_rank: self.score_by_priority_rank.apply(current.score_by_priority_rank),
            score_by_severity_of_impact: self.score_by_severity_of_impact.apply(current.score_by_severity_of_impact),
            score_by_magnitude_of_damage: self.score_by_magnitude_of_damage.apply(current.score_by_magnitude_of_damage),
            score_by_harm_grade: self.score_by_harm_grade.apply(current.score_by_harm_grade),
            score_by_failure_condition: self.score_by_failure_condition.apply(current.score_by_failure_condition),
            score_by_moscow_requirement: self.score_by_moscow_requirement.apply(current.score_by_moscow_requirement),
            score_by_frequency_percent: self.score_by_frequency_percent.apply(current.score_by_frequency_percent),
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
        .prefix("api/issue-tracker/issue_trackers/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
