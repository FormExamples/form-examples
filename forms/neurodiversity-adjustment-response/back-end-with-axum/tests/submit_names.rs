#![forbid(unsafe_code)]

use axa_test::prelude::*;
use neurodiversity_adjustment_response_axum_crate::app::App;
use serde_json::Value;
use serial_test::serial;
use uuid::Uuid;

/// The rule ids that fire when a response for this worker and manager is submitted.
async fn fired(
    request: &TestServer,
    db: &sqlx::PgPool,
    worker: Uuid,
    manager: Uuid,
) -> Vec<String> {
    let base = "/api/neurodiversity-adjustment-response/neurodiversity_adjustment_responses";
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO neurodiversity_adjustment_responses (worker_id, manager_id) VALUES ($1, $2) RETURNING id",
    )
    .bind(worker)
    .bind(manager)
    .fetch_one(db)
    .await
    .unwrap();
    let graded = request.post(&format!("{base}/{id}/submit")).await;
    graded.assert_status_success();
    graded.json::<Value>()["firedRules"]
        .as_array()
        .expect("fired rules")
        .iter()
        .map(|rule| rule["ruleId"].as_str().unwrap_or_default().to_owned())
        .collect()
}

#[tokio::test]
#[serial]
async fn submit_reads_the_stored_worker_and_manager_names() {
    request::<App, _, _>(|request, ctx| async move {
        let mut ids = Vec::new();
        for (table, name) in [
            ("workers", "Example Worker"),
            ("managers", "Example Manager"),
            ("workers", ""),
            ("managers", ""),
        ] {
            let sql = format!("INSERT INTO {table} (name) VALUES ($1) RETURNING id");
            let id: Uuid = sqlx::query_scalar(sqlx::AssertSqlSafe(sql))
                .bind(name)
                .fetch_one(&ctx.db)
                .await
                .unwrap();
            ids.push(id);
        }

        let named = fired(&request, &ctx.db, ids[0], ids[1]).await;
        assert!(
            !named.contains(&"R-COMPLETE-WORKER-NAME".to_owned()),
            "{named:?}"
        );
        assert!(
            !named.contains(&"R-COMPLETE-MANAGER".to_owned()),
            "{named:?}"
        );

        let unnamed = fired(&request, &ctx.db, ids[2], ids[3]).await;
        assert!(
            unnamed.contains(&"R-COMPLETE-WORKER-NAME".to_owned()),
            "{unnamed:?}"
        );
        assert!(
            unnamed.contains(&"R-COMPLETE-MANAGER".to_owned()),
            "{unnamed:?}"
        );
    })
    .await;
}
