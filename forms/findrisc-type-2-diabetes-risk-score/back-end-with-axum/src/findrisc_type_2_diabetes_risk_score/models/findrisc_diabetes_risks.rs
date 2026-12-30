//! findrisc_diabetes_risks model.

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
    pub patient_identifier: String,
    pub assessed_at: Option<DateTimeWithTimeZone>,
    pub care_setting: String,
    pub age_band: String,
    pub bmi_band: String,
    pub waist_band: String,
    pub daily_activity_30_min: String,
    pub daily_fruit_veg: String,
    pub antihypertensive_meds: String,
    pub history_high_glucose: String,
    pub family_history_diabetes: String,
    pub clinical_notes: String,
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
        sqlx::query_as("SELECT * FROM findrisc_diabetes_risks WHERE deleted_at IS NULL ORDER BY id LIMIT $1 OFFSET $2")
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
        sqlx::query_as("SELECT * FROM findrisc_diabetes_risks WHERE id = $1 AND deleted_at IS NULL")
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
        sqlx::query("WITH target AS (UPDATE findrisc_diabetes_risks SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING id), child1 AS (UPDATE findrisc_diabetes_risk_grades SET deleted_at = now(), updated_at = now() WHERE findrisc_diabetes_risk_id IN (SELECT id FROM target) AND deleted_at IS NULL RETURNING id), child2 AS (UPDATE findrisc_diabetes_risk_grade_rules SET deleted_at = now(), updated_at = now() WHERE findrisc_diabetes_risk_grade_id IN (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id), child3 AS (UPDATE findrisc_diabetes_risk_grade_flags SET deleted_at = now(), updated_at = now() WHERE findrisc_diabetes_risk_grade_id IN (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id) SELECT count(*) FROM target")
            .bind(id)
            .execute(db)
            .await?;
        Ok(())
    }
}
