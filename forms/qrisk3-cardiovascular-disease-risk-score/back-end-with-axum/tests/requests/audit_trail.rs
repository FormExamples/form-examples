//! The audit trail cannot be skipped, lost or rewritten, and health probes stay open.

use axa_test::prelude::*;
use axum::http::{HeaderName, HeaderValue, StatusCode};
use qrisk3_cardiovascular_disease_risk_score::{
    app::App,
    support::{auth::AuthConfig, db},
};
use serde_json::Value;
use serial_test::serial;

const PATIENTS: &str = "/api/qrisk3-cardiovascular-disease-risk-score/patients";

fn new_patient() -> Value {
    serde_json::json!({ "name": "Audit Subject", "birthDate": "1970-01-01", "sex": "female", "allergiesSummary": "" })
}

async fn count(ctx: &axa::AppContext, sql: &'static str) -> i64 {
    sqlx::query_scalar(sql)
        .fetch_one(&db(ctx))
        .await
        .expect("count")
}

#[tokio::test]
#[serial]
async fn an_oversized_request_id_does_not_drop_the_audit_row() {
    request::<App, _, _>(|request, ctx| async move {
        let response = request
            .get(PATIENTS)
            .add_header(
                HeaderName::from_static("x-request-id"),
                HeaderValue::from_str(&"a".repeat(200)).expect("header"),
            )
            .await;
        response.assert_status(StatusCode::OK);
        assert_eq!(
            count(
                &ctx,
                "SELECT count(*) FROM audit_logs WHERE status_code = 200"
            )
            .await,
            1
        );
    })
    .await;
}

#[tokio::test]
#[serial]
async fn nothing_is_done_when_the_audit_trail_cannot_be_written() {
    request::<App, _, _>(|request, ctx| async move {
        let patient: Value = request.post(PATIENTS).json(&new_patient()).await.json();
        let id = patient["id"].as_str().expect("id").to_string();
        sqlx::query("ALTER TABLE audit_logs RENAME TO audit_logs_unavailable")
            .execute(&db(&ctx))
            .await
            .expect("rename");

        let response = request.delete(&format!("{PATIENTS}/{id}")).await;

        response.assert_status(StatusCode::SERVICE_UNAVAILABLE);
        assert_eq!(
            count(
                &ctx,
                "SELECT count(*) FROM patients WHERE deleted_at IS NULL"
            )
            .await,
            1
        );
    })
    .await;
}

#[tokio::test]
#[serial]
async fn audit_rows_cannot_be_changed_or_removed() {
    request::<App, _, _>(|request, ctx| async move {
        request.get(PATIENTS).await.assert_status(StatusCode::OK);
        for sql in [
            "UPDATE audit_logs SET actor_subject = 'someone-else'",
            "DELETE FROM audit_logs",
            "TRUNCATE audit_logs",
        ] {
            let error = sqlx::query(sql)
                .execute(&db(&ctx))
                .await
                .expect_err("audit_logs must be append-only");
            assert!(error.to_string().contains("append-only"), "{sql}: {error}");
        }
    })
    .await;
}

#[tokio::test]
#[serial]
async fn health_probes_need_no_token_when_authentication_is_on() {
    request::<App, _, _>(|request, ctx| async move {
        ctx.shared_store
            .insert(AuthConfig::parse("tok:someone:clinician", true).expect("auth config"));
        request
            .get("/_health/live")
            .await
            .assert_status(StatusCode::OK);
        request
            .get("/_health/ready")
            .await
            .assert_status(StatusCode::OK);
        request
            .get(PATIENTS)
            .await
            .assert_status(StatusCode::UNAUTHORIZED);
    })
    .await;
}
