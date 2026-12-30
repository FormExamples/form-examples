//! endoscopy_test_results model.

use serde::{Deserialize, Serialize};

use crate::support::prelude::*;

/// One row.
#[allow(missing_docs)]
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Model {
    pub created_at: DateTimeWithTimeZone,
    pub updated_at: DateTimeWithTimeZone,
    pub id: Uuid,
    #[serde(skip)]
    pub deleted_at: Option<DateTimeWithTimeZone>,
    pub status: String,
    pub originating_request_reference: String,
    pub report_status: String,
    pub performed_date: Option<Date>,
    pub reported_date: Option<Date>,
    pub procedure: String,
    pub extent_reached: String,
    pub preparation_quality: String,
    pub sedation_used: bool,
    pub clinical_history: String,
    pub mass_or_malignancy: bool,
    pub active_bleeding: bool,
    pub varices_found: bool,
    pub stricture_found: bool,
    pub ulcer_found: bool,
    pub barretts_oesophagus: bool,
    pub polyps_found: bool,
    pub inflammation_found: bool,
    pub biopsy_taken: bool,
    pub complication: String,
    pub findings_narrative: String,
    pub impression: String,
    pub reporting_category: String,
    pub recommended_follow_up: String,
    pub critical_result_communicated: bool,
    pub reported_to: String,
    pub patient_id: Uuid,
    pub clinician_id: Option<Uuid>,
}

impl Model {
    /// One page of rows in a stable order.
    ///
    /// # Errors
    ///
    /// Propagates the database error.
    pub async fn page(db: &PgPool, page: &axa::cursor_pagination::CursorPage) -> sqlx::Result<Vec<Self>> {
        let (limit, offset) = page.bounds();
        sqlx::query_as("SELECT * FROM endoscopy_test_results WHERE deleted_at IS NULL ORDER BY id LIMIT $1 OFFSET $2")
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
        sqlx::query_as("SELECT * FROM endoscopy_test_results WHERE id = $1 AND deleted_at IS NULL")
            .bind(id)
            .fetch_optional(db)
            .await
    }

    /// Soft-delete the row with this id.
    ///
    /// # Errors
    ///
    /// Propagates the database error.
    pub async fn delete(db: &PgPool, id: Uuid) -> sqlx::Result<()> {
        sqlx::query("WITH target AS (UPDATE endoscopy_test_results SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING id), child1 AS (UPDATE endoscopy_test_result_grades SET deleted_at = now(), updated_at = now() WHERE endoscopy_test_result_id IN (SELECT id FROM target) AND deleted_at IS NULL RETURNING id), child2 AS (UPDATE endoscopy_test_result_grade_rules SET deleted_at = now(), updated_at = now() WHERE endoscopy_test_result_grade_id IN (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id), child3 AS (UPDATE endoscopy_test_result_grade_flags SET deleted_at = now(), updated_at = now() WHERE endoscopy_test_result_grade_id IN (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id) SELECT count(*) FROM target")
            .bind(id)
            .execute(db)
            .await?;
        Ok(())
    }
}
