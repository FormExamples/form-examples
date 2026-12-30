use axa_test::prelude::*;
use qrisk3_cardiovascular_disease_risk_score::app::App;
use serde_json::Value;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn patch_patient_merges_fields_and_distinguishes_omitted_from_null() {
    request::<App, _, _>(|request, _ctx| async move {
        let create_body = serde_json::json!({
            "name": "Ada Lovelace",
            "birthDate": "1985-12-10",
            "sex": "female",
            "email": "ada@example.org",
            "phone": "+441234567890",
            "postalAddressAsFullText": "12 St James Square, London",
            "countryAsIso31661Alpha2": "GB",
            "postcode": "SW1Y 4LD",
            "unitedKingdomNhsNumber": "9434765919",
            "hospitalMrn": "MRN-PATCH-01",
            "heightAsCm": 168.0,
            "weightAsKg": 64.0,
            "bodyMassIndex": 22.7,
            "allergiesSummary": "None"
        });

        let created: Value = request
            .post("/api/qrisk3-cardiovascular-disease-risk-score/patients")
            .json(&create_body)
            .await
            .json();
        let id = created["id"].as_str().expect("patient UUID");

        // 1. Patch a single field: every other field (required and nullable) stays intact.
        let patch_one = request
            .patch(&format!(
                "/api/qrisk3-cardiovascular-disease-risk-score/patients/{id}"
            ))
            .json(&serde_json::json!({ "allergiesSummary": "Penicillin rash" }))
            .await;
        assert_eq!(patch_one.status_code(), 200, "body: {}", patch_one.text());
        let after_one: Value = patch_one.json();
        assert_eq!(after_one["allergiesSummary"], "Penicillin rash");
        assert_eq!(after_one["name"], "Ada Lovelace");
        assert_eq!(after_one["email"], "ada@example.org");
        assert_eq!(after_one["phone"], "+441234567890");
        assert_eq!(after_one["postcode"], "SW1Y 4LD");
        assert_eq!(after_one["heightAsCm"].as_f64(), Some(168.0));

        // 2. Explicit null clears nullable fields while omitted nullable fields stay intact.
        let patch_null = request
            .patch(&format!(
                "/api/qrisk3-cardiovascular-disease-risk-score/patients/{id}"
            ))
            .json(&serde_json::json!({ "email": null }))
            .await;
        assert_eq!(patch_null.status_code(), 200, "body: {}", patch_null.text());
        let after_null: Value = patch_null.json();
        assert!(after_null["email"].is_null());
        assert_eq!(after_null["phone"], "+441234567890");
        assert_eq!(after_null["postcode"], "SW1Y 4LD");

        // 3. Explicit null on a non-nullable field is refused with 422 and leaves the row unchanged.
        let bad_null = request
            .patch(&format!(
                "/api/qrisk3-cardiovascular-disease-risk-score/patients/{id}"
            ))
            .json(&serde_json::json!({ "name": null }))
            .await;
        assert_eq!(bad_null.status_code(), 422, "body: {}", bad_null.text());

        // 4. Read back from database to verify persisted merge state.
        let fetched: Value = request
            .get(&format!(
                "/api/qrisk3-cardiovascular-disease-risk-score/patients/{id}"
            ))
            .await
            .json();
        assert_eq!(fetched["name"], "Ada Lovelace");
        assert_eq!(fetched["allergiesSummary"], "Penicillin rash");
        assert!(fetched["email"].is_null());
        assert_eq!(fetched["phone"], "+441234567890");

        // 5. Patching an unknown id returns 404.
        let missing = request
            .patch(&format!(
                "/api/qrisk3-cardiovascular-disease-risk-score/patients/{}",
                uuid::Uuid::new_v4()
            ))
            .json(&serde_json::json!({ "name": "Nobody" }))
            .await;
        assert_eq!(missing.status_code(), 404);
    })
    .await;
}
