//! Holds this engine to the front end's.
//!
//! `examples/personas.json` records what `front-end-with-html/js/` gives for each
//! persona; `bin/test-personas` keeps that file true. This engine must give the
//! same scores, bands, rules, flags and text, so a rule changed in one place only
//! fails here. Do not relax the comparison: port the rule.

use cardiology_request_axum_crate::engine::{CardiologyRequest, calculate_grade};
use serde_json::{Value, json};

const PERSONAS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../examples/personas.json");

/// The front end groups its answers; the crate keeps them flat, under the names of
/// the `sql/` columns.
fn slot(field: &str) -> &str {
    match field {
        "clinicianName" => "referringClinician",
        "clinicianRole" => "referrerRole",
        _ => field,
    }
}

/// The front end's state as the crate's input. A field with no place in the input
/// type fails the test, so nothing the front end asks is dropped unseen.
fn input(state: &Value) -> CardiologyRequest {
    let mut fields = serde_json::to_value(CardiologyRequest::default()).unwrap();
    for (section, answers) in state.as_object().unwrap() {
        for (field, answer) in answers.as_object().unwrap() {
            // Stored as one name, set below.
            if section == "patient" && matches!(field.as_str(), "firstName" | "lastName") {
                continue;
            }
            let slot = slot(field);
            assert!(
                fields.get(slot).is_some(),
                "no input field for {section}.{field}"
            );
            fields[slot] = answer.clone();
        }
    }
    let patient = &state["patient"];
    let names = ["firstName", "lastName"].map(|key| patient[key].as_str().unwrap());
    fields["patientName"] = names.join(" ").trim().into();
    serde_json::from_value(fields).unwrap()
}

fn graded(input: &CardiologyRequest) -> Value {
    serde_json::to_value(calculate_grade(input)).unwrap()
}

/// The `key`s of a list of rules or flags.
fn each(items: &Value, key: &str) -> Vec<Value> {
    let items = items.as_array().unwrap();
    items.iter().map(|item| item[key].clone()).collect()
}

#[test]
fn every_persona_grades_as_the_front_end_does() {
    let text = std::fs::read_to_string(PERSONAS).unwrap();
    let document: Value = serde_json::from_str(&text).unwrap();
    let personas = document["personas"].as_array().unwrap();
    assert!(!personas.is_empty());
    for persona in personas {
        let name = &persona["name"];
        let expected = persona["expected"].as_object().unwrap();
        let result = graded(&input(&persona["state"]));
        for (key, value) in expected {
            assert_eq!(result.get(key), Some(value), "{name}: {key}");
        }
        for key in result.as_object().unwrap().keys() {
            assert!(
                key == "gradedAt" || expected.contains_key(key),
                "{name}: the front end has no {key}"
            );
        }
    }
}

#[test]
fn a_blank_form_grades_as_the_front_end_does() {
    let result = graded(&CardiologyRequest::default());
    let expected = json!({
        "appropriatenessBand": "",
        "safetyBand": "",
        "completenessPercent": 0,
        "triageTier": "",
        "targetTimeframe": "",
        "recommendation": "query-referrer",
        "provisional": true,
        "missingItems": [
                "troponin status",
                "BNP / NT-proBNP status",
                "requested urgency"
        ]
    });
    for (key, value) in expected.as_object().unwrap() {
        assert_eq!(result.get(key), Some(value), "{key}");
    }
    assert_eq!(
        each(&result["firedRules"], "ruleId"),
        [
            "R-APPROP-UNSPECIFIED",
            "R-COMPLETE-REASON",
            "R-COMPLETE-CLINICAL-QUESTION",
            "R-COMPLETE-SERVICE",
            "R-COMPLETE-PATIENT-NAME",
            "R-COMPLETE-NHS-NUMBER",
            "R-COMPLETE-DOB",
            "R-COMPLETE-CLINICIAN",
            "R-COMPLETE-REFERRAL-DATE",
            "R-COMPLETE-URGENCY"
        ]
    );
    let flags = &result["flags"];
    assert_eq!(
        each(flags, "flagId"),
        [
            "F-MISSING-REASON-001",
            "F-MISSING-CLINICAL-QUESTION-001",
            "F-INCOMPLETE-SCREEN-001"
        ]
    );
    assert_eq!(each(flags, "priority"), ["medium", "medium", "medium"]);
}
