use axa_test::prelude::*;
use axum::http::{HeaderName, HeaderValue};
use qrisk3_cardiovascular_disease_risk_score::{
    app::App,
    support::{auth::AuthConfig, db},
};
use serde_json::Value;
use serial_test::serial;

fn bearer(token: &str) -> (HeaderName, HeaderValue) {
    (
        axum::http::header::AUTHORIZATION,
        HeaderValue::from_str(&format!("Bearer {token}")).expect("valid header"),
    )
}

#[tokio::test]
#[serial]
async fn enforces_bearer_auth_record_level_scope_and_metadata_only_audit_log() {
    request::<App, _, _>(|request, ctx| async move {
        // Seed two patients and two assessments while local test mode is open, then
        // activate enforced bearer authentication on the shared AppContext.
        let p_a: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/patients")
            .json(&serde_json::json!({
                "name": "Patient Alpha SecretName",
                "birthDate": "1972-04-12",
                "sex": "female",
                "unitedKingdomNhsNumber": "9434765919",
                "allergiesSummary": "Confidential allergy note"
            }))
            .await
            .json();
        let pid_a = p_a["id"].as_str().expect("patient A uuid").to_string();

        let p_b: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/patients")
            .json(&serde_json::json!({
                "name": "Patient Beta SecretName",
                "birthDate": "1969-09-21",
                "sex": "male",
                "allergiesSummary": "None"
            }))
            .await
            .json();
        let pid_b = p_b["id"].as_str().expect("patient B uuid").to_string();

        let make_score = |pid: &str, ident: &str, note: &str| {
            serde_json::json!({
                "clinicianName": "Dr Jane Clinic",
                "clinicianRole": "gp",
                "assessedAt": "2026-09-02T10:00:00Z",
                "careSetting": "general-practice",
                "patientIdentifier": ident,
                "age": 54.0,
                "sex": "female",
                "ethnicity": "white-or-not-stated",
                "postcode": "SW1A 1AA",
                "smokingStatus": "non",
                "bodyMassIndex": 24.5,
                "diabetesStatus": "none",
                "cholesterolHdlRatio": 3.8,
                "systolicBloodPressure": 122.0,
                "onBloodPressureTreatment": "no",
                "familyHistoryChd": "no",
                "atrialFibrillation": "no",
                "chronicKidneyDiseaseStage": "none",
                "migraine": "no",
                "rheumatoidArthritis": "no",
                "systemicLupusErythematosus": "no",
                "severeMentalIllness": "no",
                "erectileDysfunction": "",
                "onAtypicalAntipsychotics": "no",
                "onCorticosteroids": "no",
                "hasEstablishedCvd": "no",
                "hasFamilialHypercholesterolaemia": "no",
                "clinicalNote": note,
                "patientId": pid
            })
        };

        let s_a: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_scores")
            .json(&make_score(&pid_a, "ID-ALPHA", "Sensitive clinical note alpha"))
            .await
            .json();
        let sid_a = s_a["id"].as_str().expect("score A uuid").to_string();

        let s_b: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_scores")
            .json(&make_score(&pid_b, "ID-BETA", "Sensitive clinical note beta"))
            .await
            .json();
        let sid_b = s_b["id"].as_str().expect("score B uuid").to_string();

        // Enforce bearer authentication with one clinician and one patient-A token.
        let cfg = AuthConfig::parse(
            &format!("tok-doc:dr-clinic:clinician,tok-pt-a:patient-alpha:patient:{pid_a}"),
            true,
        )
        .expect("valid auth config");
        ctx.shared_store.insert(cfg);

        // 1. OpenAPI stays public; domain endpoints reject unauthenticated or invalid tokens with 401.
        let spec_res = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/openapi.yaml")
            .await;
        assert_eq!(spec_res.status_code(), 200);

        let unauth = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments")
            .await;
        assert_eq!(unauth.status_code(), 401);

        let (k, v) = bearer("wrong-token");
        let bad_tok = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments")
            .add_header(k, v)
            .await;
        assert_eq!(bad_tok.status_code(), 401);

        // 2. Clinician sees both patients on the dashboard.
        let (k, v) = bearer("tok-doc");
        let doc_dash = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments")
            .add_header(k, v)
            .await;
        assert_eq!(doc_dash.status_code(), 200);
        let doc_body: Value = doc_dash.json();
        assert_eq!(doc_body["total"], 2);

        // 3. Patient A can read their own patient row, own score, and scoped dashboard (total == 1).
        let (k, v) = bearer("tok-pt-a");
        assert_eq!(
            request
                .get(&format!("/api/qrisk3-cardiovascular-disease-risk-score/patients/{pid_a}"))
                .add_header(k, v)
                .await
                .status_code(),
            200
        );
        let (k, v) = bearer("tok-pt-a");
        assert_eq!(
            request
                .get(&format!("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_scores/{sid_a}"))
                .add_header(k, v)
                .await
                .status_code(),
            200
        );
        let (k, v) = bearer("tok-pt-a");
        let pt_dash: Value = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments")
            .add_header(k, v)
            .await
            .json();
        assert_eq!(pt_dash["total"], 1);
        assert_eq!(pt_dash["items"][0]["patientIdentifier"], "ID-ALPHA");

        // 4. Patient A is forbidden from reading Patient B, clinicians, or mutating any record.
        let (k, v) = bearer("tok-pt-a");
        assert_eq!(
            request
                .get(&format!("/api/qrisk3-cardiovascular-disease-risk-score/patients/{pid_b}"))
                .add_header(k, v)
                .await
                .status_code(),
            403
        );
        let (k, v) = bearer("tok-pt-a");
        assert_eq!(
            request
                .get(&format!("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_scores/{sid_b}"))
                .add_header(k, v)
                .await
                .status_code(),
            403
        );
        let (k, v) = bearer("tok-pt-a");
        assert_eq!(
            request
                .get("/api/qrisk3-cardiovascular-disease-risk-score/clinicians")
                .add_header(k, v)
                .await
                .status_code(),
            403
        );
        let (k, v) = bearer("tok-pt-a");
        assert_eq!(
            request
                .patch(&format!("/api/qrisk3-cardiovascular-disease-risk-score/patients/{pid_a}"))
                .add_header(k, v)
                .json(&serde_json::json!({ "allergiesSummary": "Tampered" }))
                .await
                .status_code(),
            403
        );

        // 5. Verify append-only metadata-only audit trail recorded 401, 200, and 403 events
        //    and contains zero clinical payload strings or secrets.
        let audit_rows: Vec<(String, String, String, String, i32)> = sqlx::query_as(
            "SELECT actor_subject, actor_role, http_method, route_path, status_code \
             FROM audit_logs ORDER BY occurred_at ASC",
        )
        .fetch_all(&db(&ctx))
        .await
        .expect("query audit_logs");

        assert!(audit_rows.iter().any(|r| r.0 == "anonymous" && r.4 == 401));
        assert!(audit_rows.iter().any(|r| r.0 == "dr-clinic" && r.1 == "clinician" && r.4 == 200));
        assert!(audit_rows.iter().any(|r| r.0 == "patient-alpha" && r.1 == "patient" && r.4 == 200));
        assert!(audit_rows.iter().any(|r| r.0 == "patient-alpha" && r.1 == "patient" && r.4 == 403));

        let serialized_audit = format!("{audit_rows:?}");
        assert!(!serialized_audit.contains("SecretName"));
        assert!(!serialized_audit.contains("9434765919"));
        assert!(!serialized_audit.contains("Confidential allergy"));
        assert!(!serialized_audit.contains("Sensitive clinical note"));
        assert!(!serialized_audit.contains("tok-doc"));
        assert!(!serialized_audit.contains("tok-pt-a"));
    })
    .await;
}
