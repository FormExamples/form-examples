use axa_test::prelude::*;
use qrisk3_cardiovascular_disease_risk_score::app::App;
use serde_json::Value;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn dashboard_returns_zero_rows_on_empty_database() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments")
            .await;
        assert_eq!(res.status_code(), 200, "body: {}", res.text());
        let body: Value = res.json();
        assert_eq!(body["total"], 0);
        assert_eq!(body["items"].as_array().map(Vec::len), Some(0));
    })
    .await;
}

#[tokio::test]
#[serial]
async fn dashboard_joins_patients_computes_status_and_counts_active_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let patient: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/patients")
            .json(&serde_json::json!({
                "name": "Patel, Priya",
                "birthDate": "1974-05-14",
                "sex": "female",
                "allergiesSummary": "None"
            }))
            .await
            .json();
        let patient_id = patient["id"].as_str().expect("patient UUID");

        let score_body = serde_json::json!({
            "clinicianName": "Dr Sarah Patel",
            "clinicianRole": "gp",
            "assessedAt": "2026-09-01T09:30:00Z",
            "careSetting": "general-practice",
            "patientIdentifier": "PT-QR3-101",
            "age": 52.0,
            "sex": "female",
            "ethnicity": "indian",
            "townsendScore": 0.4,
            "postcode": "E1 4NS",
            "smokingStatus": "non",
            "bodyMassIndex": 25.1,
            "diabetesStatus": "none",
            "cholesterolHdlRatio": 4.2,
            "systolicBloodPressure": 128.0,
            "systolicBloodPressureSd": 4.0,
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
            "clinicalNote": "Complete baseline",
            "patientId": patient_id
        });
        let score: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_scores")
            .json(&score_body)
            .await
            .json();
        let score_id = score["id"].as_str().expect("score UUID");

        let grade: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_score_grades")
            .json(&serde_json::json!({
                "tenYearRiskPercent": null,
                "riskBand": "",
                "heartAge": null,
                "linearPredictor": null,
                "gradedAt": "2026-09-01T09:31:00Z",
                "qrisk3CardiovascularDiseaseRiskScoreId": score_id
            }))
            .await
            .json();
        let grade_id = grade["id"].as_str().expect("grade UUID");

        let flag_res = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/qrisk3_cardiovascular_disease_risk_score_grade_flags")
            .json(&serde_json::json!({
                "flagId": "F-BP-001",
                "category": "severe-hypertension",
                "priority": "medium",
                "description": "Review BP",
                "suggestedAction": "Repeat clinic BP",
                "qrisk3CardiovascularDiseaseRiskScoreGradeId": grade_id
            }))
            .await;
        assert_eq!(flag_res.status_code(), 200, "body: {}", flag_res.text());

        let res = request
            .get("/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments")
            .await;
        assert_eq!(res.status_code(), 200, "body: {}", res.text());
        let body: Value = res.json();
        assert_eq!(body["total"], 1);
        let items = body["items"].as_array().expect("items array");
        assert_eq!(items.len(), 1);
        assert_eq!(items[0]["id"], score_id);
        assert_eq!(items[0]["patientIdentifier"], "PT-QR3-101");
        assert_eq!(items[0]["patientName"], "Patel, Priya");
        assert_eq!(items[0]["careSetting"], "general-practice");
        assert_eq!(items[0]["inputStatus"], "complete");
        assert_eq!(items[0]["flagCount"], 1);
        assert_eq!(items[0]["assessedAt"], "2026-09-01");
    })
    .await;
}
