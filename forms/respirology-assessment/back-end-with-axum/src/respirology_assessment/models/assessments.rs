//! assessments model.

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
    pub status: String,
    pub patient_id: Uuid,
    pub fev1: Option<f64>,
    pub fvc: Option<f64>,
    pub fev1_fvc_ratio: Option<f64>,
    pub dlco: Option<f64>,
    pub tlc: Option<f64>,
    pub oxygen_saturation: Option<f64>,
    pub osa_screen_snoring: String,
    pub osa_screen_tired: String,
    pub osa_screen_observed_apnoea: String,
    pub osa_screen_hypertension: String,
    pub osa_screen_bmi_over35: String,
    pub osa_screen_age50_plus: String,
    pub osa_screen_neck_over40cm: String,
    pub osa_screen_male: String,
    pub stop_bang_score: Option<i32>,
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
            "SELECT * FROM assessments WHERE deleted_at IS NULL ORDER BY id LIMIT $1 \
            OFFSET $2",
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
        sqlx::query_as("SELECT * FROM assessments WHERE id = $1 AND deleted_at IS NULL")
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
            "WITH target AS (UPDATE assessments SET deleted_at = now(), updated_at = \
            now() WHERE id = $1 AND deleted_at IS NULL RETURNING id), child1 AS (UPDATE \
            assessment_current_medications SET deleted_at = now(), updated_at = now() \
            WHERE assessment_id IN (SELECT id FROM target) AND deleted_at IS NULL \
            RETURNING id), child2 AS (UPDATE grades SET deleted_at = now(), updated_at = \
            now() WHERE assessment_id IN (SELECT id FROM target) AND deleted_at IS NULL \
            RETURNING id), child3 AS (UPDATE assessment_medication_items SET deleted_at \
            = now(), updated_at = now() WHERE current_medications_id IN \
            (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id), child4 AS \
            (UPDATE grading_fired_rules SET deleted_at = now(), updated_at = now() WHERE \
            grade_id IN (SELECT id FROM child2) AND deleted_at IS NULL RETURNING id), \
            child5 AS (UPDATE grading_additional_flags SET deleted_at = now(), \
            updated_at = now() WHERE grade_id IN (SELECT id FROM child2) AND deleted_at \
            IS NULL RETURNING id) SELECT count(*) FROM target",
        )
        .bind(id)
        .execute(db)
        .await?;
        Ok(())
    }
}
