//! Holds this engine to the front end's.
//!
//! `examples/personas.json` records what `front-end-with-html/js/` gives for each
//! persona; `bin/test-personas` keeps that file true. This engine must give the
//! same scores, bands, rules, flags and text, so a rule changed in one place only
//! fails here. Do not relax the comparison: port the rule.

use neurodiversity_adjustment_review_axum_crate::engine::{
    grader::calculate_grade, types::NeurodiversityAdjustmentReview,
};
use serde_json::{Value, json};

const PERSONAS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../examples/personas.json");

/// The front end groups its answers; the crate keeps them flat, with the worker's
/// and the manager's prefixed.
fn slot(section: &str, field: &str) -> String {
    if section != "worker" && section != "manager" {
        return field.to_owned();
    }
    let (first, rest) = field.split_at(1);
    format!("{section}{}{rest}", first.to_uppercase())
}

/// The front end's state as the crate's input. A field with no place in the input
/// type fails the test, so nothing the front end asks is dropped unseen.
fn input(state: &Value) -> NeurodiversityAdjustmentReview {
    let mut fields = serde_json::to_value(NeurodiversityAdjustmentReview::default()).unwrap();
    for (section, answers) in state.as_object().unwrap() {
        for (field, answer) in answers.as_object().unwrap() {
            let slot = slot(section, field);
            assert!(
                fields.get(&slot).is_some(),
                "no input field for {section}.{field}"
            );
            fields[slot] = answer.clone();
        }
    }
    serde_json::from_value(fields).unwrap()
}

fn graded(input: &NeurodiversityAdjustmentReview) -> Value {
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
    let result = graded(&NeurodiversityAdjustmentReview::default());
    let expected = json!({
        "effectivenessBand": "not-yet-assessed",
        "wellbeingRiskBand": "",
        "provisional": false,
        "completenessPercent": 0,
        "nextStepUrgency": "",
        "targetTimeframe": "",
        "recommendation": "schedule-next-review",
        "recommendationLabel": "Schedule the next review"
    });
    for (key, value) in expected.as_object().unwrap() {
        assert_eq!(result.get(key), Some(value), "{key}");
    }
    assert_eq!(
        each(&result["firedRules"], "ruleId"),
        [
            "R-EFFECT-NOT-ASSESSED",
            "R-WELL-UNANSWERED",
            "R-COMPLETE-EFFECTIVENESS",
            "R-COMPLETE-WORKER-FEEDBACK",
            "R-COMPLETE-SATISFACTION",
            "R-COMPLETE-WELLBEING",
            "R-COMPLETE-NEXT-REVIEW",
            "R-COMPLETE-REVIEW-DATE",
            "R-COMPLETE-METHOD",
            "R-COMPLETE-WORKER-NAME",
            "R-COMPLETE-MANAGER",
            "R-COMPLETE-STATUS",
            "R-NEXT-UNANSWERED"
        ]
    );
    let flags = &result["flags"];
    assert_eq!(
        each(flags, "flagId"),
        [
            "F-NO-NEXT-REVIEW-001",
            "F-INCOMPLETE-REVIEW-001",
            "F-WELLBEING-UNANSWERED-001"
        ]
    );
    assert_eq!(each(flags, "priority"), ["medium", "medium", "medium"]);
}
