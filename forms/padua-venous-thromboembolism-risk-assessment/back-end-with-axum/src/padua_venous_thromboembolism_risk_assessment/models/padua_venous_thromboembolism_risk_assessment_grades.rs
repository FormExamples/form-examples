//! padua_venous_thromboembolism_risk_assessment_grades model.

use serde::{Deserialize, Serialize};

use crate::support::prelude::*;

/// One row.
#[allow(missing_docs)]
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Model {
    pub created_at: DateTimeWithTimeZone,
    pub updated_at: DateTimeWithTimeZone,
    pub id: Uuid,
    #[serde(skip)]
    pub deleted_at: Option<DateTimeWithTimeZone>,
    pub active_cancer_points: Option<i32>,
    pub previous_vte_points: Option<i32>,
    pub reduced_mobility_points: Option<i32>,
    pub known_thrombophilia_points: Option<i32>,
    pub recent_trauma_or_surgery_points: Option<i32>,
    pub elderly_age_points: Option<i32>,
    pub heart_or_respiratory_failure_points: Option<i32>,
    pub acute_mi_or_ischaemic_stroke_points: Option<i32>,
    pub acute_infection_or_rheumatological_points: Option<i32>,
    pub obesity_points: Option<i32>,
    pub ongoing_hormonal_treatment_points: Option<i32>,
    pub total_score: Option<i32>,
    pub risk_band: String,
    pub prophylaxis_recommendation: String,
    pub graded_at: DateTimeWithTimeZone,
    pub padua_venous_thromboembolism_risk_assessment_id: Uuid,
    pub provisional: bool,
    pub missing_items: serde_json::Value,
}

impl Model {
    /// One page of rows in a stable order, with one row more than the page
    /// when more follow, which `CursorPage::respond` drops.
    ///
    /// # Errors
    ///
    /// Propagates the database error.
    pub async fn page(db: &PgPool, page: &axa::cursor_pagination::CursorPage) -> sqlx::Result<Vec<Self>> {
        let (limit, offset) = page.bounds();
        sqlx::query_as(
            "SELECT * FROM padua_venous_thromboembolism_risk_assessment_grades WHERE \
            deleted_at IS NULL ORDER BY id LIMIT $1 OFFSET $2",
        )
        .bind(limit)
        .bind(offset)
        .fetch_all(db)
        .await
    }

    /// The row with this id, if there is one.
    ///
    /// # Errors
    ///
    /// Propagates the database error.
    pub async fn find_by_id(db: &PgPool, id: Uuid) -> sqlx::Result<Option<Self>> {
        sqlx::query_as(
            "SELECT * FROM padua_venous_thromboembolism_risk_assessment_grades WHERE id = \
            $1 AND deleted_at IS NULL",
        )
        .bind(id)
        .fetch_optional(db)
        .await
    }

    /// Delete the row with this id.
    ///
    /// # Errors
    ///
    /// Propagates the database error.
    pub async fn delete(db: &PgPool, id: Uuid) -> sqlx::Result<()> {
        sqlx::query(
            "WITH target AS (UPDATE padua_venous_thromboembolism_risk_assessment_grades \
            SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS \
            NULL RETURNING id), child1 AS (UPDATE \
            padua_venous_thromboembolism_risk_assessment_grade_rules SET deleted_at = \
            now(), updated_at = now() WHERE \
            padua_venous_thromboembolism_risk_assessment_grade_id IN (SELECT id FROM \
            target) AND deleted_at IS NULL RETURNING id), child2 AS (UPDATE \
            padua_venous_thromboembolism_risk_assessment_grade_flags SET deleted_at = \
            now(), updated_at = now() WHERE \
            padua_venous_thromboembolism_risk_assessment_grade_id IN (SELECT id FROM \
            target) AND deleted_at IS NULL RETURNING id) SELECT count(*) FROM target",
        )
        .bind(id)
        .execute(db)
        .await?;
        Ok(())
    }
}
