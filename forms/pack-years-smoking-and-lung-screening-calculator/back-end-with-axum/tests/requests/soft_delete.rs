use axa_test::prelude::*;
use serial_test::serial;
use uuid::Uuid;
use pack_years_smoking_and_lung_screening_calculator::app::App;

#[tokio::test]
#[serial]
async fn delete_hides_the_row_and_keeps_it() {
    request::<App, _, _>(|request, ctx| async move {
        let row0: Uuid = sqlx::query_scalar("INSERT INTO patients (name, birth_date) VALUES ('', '2026-01-01') RETURNING id")
            .fetch_one(&ctx.db).await.unwrap();
        let row1: Uuid = sqlx::query_scalar("INSERT INTO pack_years_lungs (patient_id) VALUES ($1) RETURNING id")
            .bind(row0).fetch_one(&ctx.db).await.unwrap();
        let row2: Uuid = sqlx::query_scalar("INSERT INTO pack_years_lung_grades (graded_at, pack_years_lung_id) VALUES (now(), $1) RETURNING id")
            .bind(row1).fetch_one(&ctx.db).await.unwrap();
        let row3: Uuid = sqlx::query_scalar("INSERT INTO pack_years_lung_grade_rules (rule_id, instrument, pack_years_lung_grade_id) VALUES ('', 'pack-years-ldct', $1) RETURNING id")
            .bind(row2).fetch_one(&ctx.db).await.unwrap();

        let path = format!("/api/pack-years-smoking-and-lung-screening-calculator/pack_years_lung_grades/{row2}");
        let live = request.get(&path).await;
        assert_eq!(live.status_code(), 200);
        let body = live.json::<serde_json::Value>();
        assert!(body.get("deletedAt").is_none());

        request.delete(&path).await.assert_status_success();
        assert_eq!(request.get(&path).await.status_code(), 404);
        assert_eq!(request.delete(&path).await.status_code(), 404);

        let deleted: Option<String> = sqlx::query_scalar("SELECT deleted_at::text FROM pack_years_lung_grades WHERE id = $1")
            .bind(row2).fetch_one(&ctx.db).await.unwrap();
        assert!(deleted.is_some());

        let child_deleted: Option<String> = sqlx::query_scalar("SELECT deleted_at::text FROM pack_years_lung_grade_rules WHERE id = $1")
            .bind(row3).fetch_one(&ctx.db).await.unwrap();
        assert!(child_deleted.is_some());
    }).await;
}
