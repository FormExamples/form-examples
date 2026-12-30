use axa_test::prelude::*;
use serial_test::serial;
use uuid::Uuid;
use pecarn_paediatric_head_injury_rule::app::App;

#[tokio::test]
#[serial]
async fn delete_hides_the_row_and_keeps_it() {
    request::<App, _, _>(|request, ctx| async move {
        let row0: Uuid = sqlx::query_scalar("INSERT INTO patients (name, birth_date) VALUES ('', '2026-01-01') RETURNING id")
            .fetch_one(&ctx.db).await.unwrap();
        let row1: Uuid = sqlx::query_scalar("INSERT INTO pecarn_head_injury_rules (patient_id) VALUES ($1) RETURNING id")
            .bind(row0).fetch_one(&ctx.db).await.unwrap();
        let row2: Uuid = sqlx::query_scalar("INSERT INTO pecarn_head_injury_rule_grades (graded_at, pecarn_head_injury_rule_id) VALUES (now(), $1) RETURNING id")
            .bind(row1).fetch_one(&ctx.db).await.unwrap();
        let row3: Uuid = sqlx::query_scalar("INSERT INTO pecarn_head_injury_rule_grade_rules (rule_id, instrument, pecarn_head_injury_rule_grade_id) VALUES ('', 'pecarn-high-risk', $1) RETURNING id")
            .bind(row2).fetch_one(&ctx.db).await.unwrap();

        let path = format!("/api/pecarn-paediatric-head-injury-rule/pecarn_head_injury_rule_grades/{row2}");
        let live = request.get(&path).await;
        assert_eq!(live.status_code(), 200);
        let body = live.json::<serde_json::Value>();
        assert!(body.get("deletedAt").is_none());

        request.delete(&path).await.assert_status_success();
        assert_eq!(request.get(&path).await.status_code(), 404);
        assert_eq!(request.delete(&path).await.status_code(), 404);

        let deleted: Option<String> = sqlx::query_scalar("SELECT deleted_at::text FROM pecarn_head_injury_rule_grades WHERE id = $1")
            .bind(row2).fetch_one(&ctx.db).await.unwrap();
        assert!(deleted.is_some());

        let child_deleted: Option<String> = sqlx::query_scalar("SELECT deleted_at::text FROM pecarn_head_injury_rule_grade_rules WHERE id = $1")
            .bind(row3).fetch_one(&ctx.db).await.unwrap();
        assert!(child_deleted.is_some());
    }).await;
}
