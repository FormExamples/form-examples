//! mchat_rf_screenings model.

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
    pub q01_follows_point: String,
    pub q02_suspected_deaf: String,
    pub q03_pretend_play: String,
    pub q04_climbs_things: String,
    pub q05_unusual_finger_movements: String,
    pub q06_points_to_ask: String,
    pub q07_points_to_show: String,
    pub q08_interest_in_children: String,
    pub q09_shows_objects: String,
    pub q10_responds_to_name: String,
    pub q11_smiles_back: String,
    pub q12_upset_by_noise: String,
    pub q13_walks: String,
    pub q14_eye_contact: String,
    pub q15_copies_actions: String,
    pub q16_looks_where_you_look: String,
    pub q17_seeks_attention: String,
    pub q18_understands_instructions: String,
    pub q19_checks_face_when_new: String,
    pub q20_likes_movement: String,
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
        sqlx::query_as("SELECT * FROM mchat_rf_screenings WHERE deleted_at IS NULL ORDER BY id LIMIT $1 OFFSET $2")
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
        sqlx::query_as("SELECT * FROM mchat_rf_screenings WHERE id = $1 AND deleted_at IS NULL")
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
        sqlx::query("WITH target AS (UPDATE mchat_rf_screenings SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING id), child1 AS (UPDATE mchat_rf_screening_grades SET deleted_at = now(), updated_at = now() WHERE mchat_rf_screening_id IN (SELECT id FROM target) AND deleted_at IS NULL RETURNING id), child2 AS (UPDATE mchat_rf_screening_grade_rules SET deleted_at = now(), updated_at = now() WHERE mchat_rf_screening_grade_id IN (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id), child3 AS (UPDATE mchat_rf_screening_grade_flags SET deleted_at = now(), updated_at = now() WHERE mchat_rf_screening_grade_id IN (SELECT id FROM child1) AND deleted_at IS NULL RETURNING id) SELECT count(*) FROM target")
            .bind(id)
            .execute(db)
            .await?;
        Ok(())
    }
}
