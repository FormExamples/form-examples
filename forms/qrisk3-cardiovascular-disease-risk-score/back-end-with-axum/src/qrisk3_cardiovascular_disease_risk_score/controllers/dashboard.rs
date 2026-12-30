//! Dashboard listing endpoint under
//! `/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`.
//!
//! Joins active QRISK3 input records with their patient records and active
//! grade flag counts so the clinician dashboard can render live records without
//! calculating a licensed QRISK3 score or silently substituting sample rows.

use axum::Extension;
use axum::http::{HeaderValue, header};
use axum::response::IntoResponse;
use serde::Serialize;

use crate::models::qrisk3_cardiovascular_disease_risk_scores::Model as ScoreModel;
use crate::support::auth::{AuthPrincipal, principal_from_ext};
use crate::support::prelude::*;

/// One row displayed in the QRISK3 clinician dashboard.
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DashboardAssessmentRow {
    /// UUID of the QRISK3 input record.
    pub id: Uuid,
    /// Local patient identifier.
    pub patient_identifier: String,
    /// Patient display name from the joined `patients` table.
    pub patient_name: String,
    /// Care setting where inputs were recorded.
    pub care_setting: String,
    /// Eligibility/completeness status (`not-eligible`, `incomplete`, `complete`).
    pub input_status: String,
    /// Count of active grade flags attached to this assessment.
    pub flag_count: i64,
    /// ISO date/timestamp of the assessment (`""` if unrecorded).
    pub assessed_at: String,
}

/// Response body returned by `GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`.
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DashboardAssessmentsResponse {
    /// Page of joined dashboard rows.
    pub items: Vec<DashboardAssessmentRow>,
    /// Total count of visible active assessments.
    pub total: i64,
}

#[derive(sqlx::FromRow)]
struct DashboardQueryRow {
    #[sqlx(flatten)]
    score: ScoreModel,
    patient_name: Option<String>,
    flag_count: i64,
}

/// Compute QRISK3 input status per `spec/index.md` §4 (eligibility first, then completeness).
fn compute_input_status(s: &ScoreModel) -> &'static str {
    let not_eligible = s.has_established_cvd == "yes"
        || s.has_familial_hypercholesterolaemia == "yes"
        || s.age.is_some_and(|a| !(25.0..=84.0).contains(&a));
    if not_eligible {
        return "not-eligible";
    }
    let required_text_present = [
        s.has_established_cvd.as_str(),
        s.has_familial_hypercholesterolaemia.as_str(),
        s.sex.as_str(),
        s.ethnicity.as_str(),
        s.smoking_status.as_str(),
        s.diabetes_status.as_str(),
        s.on_blood_pressure_treatment.as_str(),
        s.family_history_chd.as_str(),
        s.atrial_fibrillation.as_str(),
        s.chronic_kidney_disease_stage.as_str(),
        s.migraine.as_str(),
        s.rheumatoid_arthritis.as_str(),
        s.systemic_lupus_erythematosus.as_str(),
        s.severe_mental_illness.as_str(),
        s.on_atypical_antipsychotics.as_str(),
        s.on_corticosteroids.as_str(),
    ]
    .iter()
    .all(|v| !v.is_empty());
    let ed_present = s.sex != "male" || !s.erectile_dysfunction.is_empty();
    let numbers_present = s.age.is_some()
        && s.body_mass_index.is_some()
        && s.cholesterol_hdl_ratio.is_some()
        && s.systolic_blood_pressure.is_some();
    if required_text_present && ed_present && numbers_present {
        "complete"
    } else {
        "incomplete"
    }
}

/// `GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`.
///
/// # Errors
///
/// Returns `422` for an invalid pagination cursor/limit or propagates database errors.
#[debug_handler]
pub async fn assessments(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
    principal: Option<Extension<AuthPrincipal>>,
) -> Result<Response> {
    let principal = principal_from_ext(principal);
    let page = cursor_page(&ctx, &uri)?;
    let (limit, offset) = page.bounds();
    let pool = db(&ctx);
    let scope_patient_id = principal.patient_scope();

    let total: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM qrisk3_cardiovascular_disease_risk_scores \
         WHERE deleted_at IS NULL AND ($1::uuid IS NULL OR patient_id = $1)",
    )
    .bind(scope_patient_id)
    .fetch_one(&pool)
    .await?;

    let mut rows: Vec<DashboardQueryRow> = sqlx::query_as(
        "SELECT s.*, p.name AS patient_name, \
            COALESCE(( \
                SELECT count(*) \
                FROM qrisk3_cardiovascular_disease_risk_score_grades g \
                JOIN qrisk3_cardiovascular_disease_risk_score_grade_flags f \
                  ON f.qrisk3_cardiovascular_disease_risk_score_grade_id = g.id \
                 AND f.deleted_at IS NULL \
                WHERE g.qrisk3_cardiovascular_disease_risk_score_id = s.id \
                  AND g.deleted_at IS NULL \
            ), 0) AS flag_count \
        FROM qrisk3_cardiovascular_disease_risk_scores s \
        LEFT JOIN patients p ON p.id = s.patient_id AND p.deleted_at IS NULL \
        WHERE s.deleted_at IS NULL AND ($3::uuid IS NULL OR s.patient_id = $3) \
        ORDER BY COALESCE(s.assessed_at, s.created_at) DESC, s.id \
        LIMIT $1 OFFSET $2",
    )
    .bind(limit)
    .bind(offset)
    .bind(scope_patient_id)
    .fetch_all(&pool)
    .await?;

    let has_next = rows.len() as i64 >= limit;
    if has_next {
        rows.pop();
    }

    let items: Vec<DashboardAssessmentRow> = rows
        .into_iter()
        .map(|row| {
            let input_status = compute_input_status(&row.score).to_string();
            let assessed_at = row
                .score
                .assessed_at
                .map(|ts| ts.to_jiff().strftime("%Y-%m-%d").to_string())
                .unwrap_or_default();
            DashboardAssessmentRow {
                id: row.score.id,
                patient_identifier: row.score.patient_identifier,
                patient_name: row.patient_name.unwrap_or_else(|| "Unknown".to_string()),
                care_setting: row.score.care_setting,
                input_status,
                flag_count: row.flag_count,
                assessed_at,
            }
        })
        .collect();

    let mut response = axum::Json(DashboardAssessmentsResponse { items, total }).into_response();
    if has_next {
        let link_resp = page.respond(vec![0_u8; limit as usize]);
        if let Some(link) = link_resp.headers().get(header::LINK) {
            if let Ok(val) = HeaderValue::from_bytes(link.as_bytes()) {
                response.headers_mut().insert(header::LINK, val);
            }
        }
    }
    Ok(response)
}

/// Routes for the QRISK3 dashboard endpoint.
pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/qrisk3-cardiovascular-disease-risk-score/dashboard/")
        .add("assessments", get(assessments))
}
