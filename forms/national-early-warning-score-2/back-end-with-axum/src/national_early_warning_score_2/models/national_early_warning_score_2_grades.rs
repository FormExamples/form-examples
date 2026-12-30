//! national_early_warning_score_2_grades model.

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
    pub aggregate_score: Option<i32>,
    pub respiratory_rate_score: Option<i32>,
    pub spo2_score: Option<i32>,
    pub oxygen_score: Option<i32>,
    pub blood_pressure_score: Option<i32>,
    pub pulse_score: Option<i32>,
    pub consciousness_score: Option<i32>,
    pub temperature_score: Option<i32>,
    pub any_single_parameter_three: String,
    pub risk_band: String,
    pub monitoring_frequency: String,
    pub recommendation: String,
    pub graded_at: DateTimeWithTimeZone,
    pub national_early_warning_score_2_id: Uuid,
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
            "SELECT * FROM national_early_warning_score_2_grades WHERE deleted_at IS NULL \
            ORDER BY id LIMIT $1 OFFSET $2",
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
            "SELECT * FROM national_early_warning_score_2_grades WHERE id = $1 AND \
            deleted_at IS NULL",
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
            "WITH target AS (UPDATE national_early_warning_score_2_grades SET deleted_at \
            = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING \
            id), child1 AS (UPDATE national_early_warning_score_2_grade_rules SET \
            deleted_at = now(), updated_at = now() WHERE \
            national_early_warning_score_2_grade_id IN (SELECT id FROM target) AND \
            deleted_at IS NULL RETURNING id), child2 AS (UPDATE \
            national_early_warning_score_2_grade_flags SET deleted_at = now(), \
            updated_at = now() WHERE national_early_warning_score_2_grade_id IN (SELECT \
            id FROM target) AND deleted_at IS NULL RETURNING id) SELECT count(*) FROM \
            target",
        )
        .bind(id)
        .execute(db)
        .await?;
        Ok(())
    }
}
