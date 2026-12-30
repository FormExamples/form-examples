//! united_states_last_will_and_testament_grades model.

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
    pub validity_class: String,
    pub residuary_percent_total: Option<f64>,
    pub elective_share_amount: Option<f64>,
    pub witness_count: Option<i32>,
    pub self_proved: String,
    pub federal_estate_tax_exposure: String,
    pub state_rule_source: String,
    pub graded_at: DateTimeWithTimeZone,
    pub united_states_last_will_and_testament_id: Uuid,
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
    pub async fn page(
        db: &PgPool,
        page: &axa::cursor_pagination::CursorPage,
    ) -> sqlx::Result<Vec<Self>> {
        let (limit, offset) = page.bounds();
        sqlx::query_as(
            "SELECT * FROM united_states_last_will_and_testament_grades WHERE deleted_at IS \
            NULL ORDER BY id LIMIT $1 OFFSET $2",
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
            "SELECT * FROM united_states_last_will_and_testament_grades WHERE id = $1 AND \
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
            "WITH target AS (UPDATE united_states_last_will_and_testament_grades SET deleted_at \
            = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL RETURNING id), \
            child1 AS (UPDATE united_states_last_will_and_testament_grade_rules SET deleted_at \
            = now(), updated_at = now() WHERE united_states_last_will_and_testament_grade_id \
            IN (SELECT id FROM target) AND deleted_at IS NULL RETURNING id), child2 AS (UPDATE \
            united_states_last_will_and_testament_grade_flags SET deleted_at = now(), \
            updated_at = now() WHERE united_states_last_will_and_testament_grade_id IN (SELECT \
            id FROM target) AND deleted_at IS NULL RETURNING id) SELECT count(*) FROM target",
        )
        .bind(id)
        .execute(db)
        .await?;
        Ok(())
    }
}
