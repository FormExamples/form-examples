//! Holds this engine to the front end's.
//!
//! `examples/personas.json` records what `front-end-with-html/js/` gives for each
//! persona; `bin/test-personas` keeps that file true. This engine must give the
//! same scores, bands, rules, flags and text, so a rule changed in one place only
//! fails here. Do not relax the comparison: port the rule.

use cardiology_response_axum_crate::engine::{
    grader::calculate_grade, types::CardiologyResponse, utils::recommendation_label,
};
use serde_json::{Value, json};

const PERSONAS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../examples/personas.json");

/// The front end's state as the crate's input. A field with no place in the input
/// type fails the test, so nothing the front end asks is dropped unseen.
fn input(state: &Value) -> CardiologyResponse {
    let mut fields = serde_json::to_value(CardiologyResponse::default()).unwrap();
    for (section, answers) in state.as_object().unwrap() {
        for (field, answer) in answers.as_object().unwrap() {
            let slot = field.as_str();
            assert!(
                fields.get(slot).is_some(),
                "no input field for {section}.{field}"
            );
            fields[slot] = answer.clone();
        }
    }
    serde_json::from_value(fields).unwrap()
}

/// The grade as JSON, with the label the front end carries beside the code.
fn graded(response: &CardiologyResponse) -> Value {
    let result = calculate_grade(response);
    let label = recommendation_label(&result.recommendation);
    let mut result = serde_json::to_value(result).unwrap();
    result["recommendationLabel"] = label.into();
    result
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
    let result = graded(&CardiologyResponse::default());
    let expected = json!({
        "responseClassification": "",
        "severity": "",
        "severityCategory": "",
        "completenessPercent": 0,
        "followUpUrgency": "",
        "targetTimeframe": "",
        "recommendedAction": "",
        "recommendation": "",
        "recommendationLabel": "Incomplete"
    });
    for (key, value) in expected.as_object().unwrap() {
        assert_eq!(result.get(key), Some(value), "{key}");
    }
    assert_eq!(
        each(&result["firedRules"], "ruleId"),
        [
            "R-CLASS-INCOMPLETE-01",
            "R-SEVERITY-INCOMPLETE-01",
            "R-COMP-SUMMARY-01",
            "R-COMP-EXAMINATION-01",
            "R-COMP-DIAGNOSIS-01",
            "R-COMP-MANAGEMENT-01",
            "R-COMP-FOLLOWUP-01",
            "R-FOLLOWUP-INCOMPLETE-01"
        ]
    );
    let flags = &result["flags"];
    assert_eq!(
        each(flags, "flagId"),
        ["F-MISSING-DIAGNOSIS-001", "F-INCOMPLETE-RESPONSE-001"]
    );
    assert_eq!(each(flags, "priority"), ["medium", "medium"]);
}
