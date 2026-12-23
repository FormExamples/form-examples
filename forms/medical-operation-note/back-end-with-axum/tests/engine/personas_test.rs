//! Holds this engine to the front end's.
//!
//! `examples/personas.json` records what `front-end-with-html/js/` gives for each
//! persona; `bin/test-personas` keeps that file true. This engine must give the
//! same scores, bands, rules, flags and text, so a rule changed in one place only
//! fails here. Do not relax the comparison: port the rule.

use medical_operation_note::engine::{grade, OperationNote};
use serde_json::{json, Value};

const PERSONAS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../examples/personas.json");

/// The front end's state as the crate's input. A field with no place in the input
/// type fails the test, so nothing the front end asks is dropped unseen.
fn input(state: &Value) -> OperationNote {
    let fields = serde_json::to_value(OperationNote::default()).unwrap();
    for (section, answers) in state.as_object().unwrap() {
        for field in answers.as_object().unwrap().keys() {
            assert!(
                fields[section].get(field).is_some(),
                "no input field for {section}.{field}"
            );
        }
    }
    serde_json::from_value(state.clone()).unwrap()
}

fn graded(input: &OperationNote) -> Value {
    serde_json::to_value(grade(input)).unwrap()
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
                expected.contains_key(key),
                "{name}: the front end has no {key}"
            );
        }
    }
}

#[test]
fn a_blank_form_grades_as_the_front_end_does() {
    let result = graded(&OperationNote::default());
    let expected = json!({
        "compositeRisk": "",
        "computedCompositeRisk": "",
        "provisional": false,
        "missingItems": [
                "anaesthetic event",
                "swab count agreed",
                "needle count agreed",
                "instrument count agreed",
                "estimated blood loss",
                "red cell units",
                "massive haemorrhage protocol",
                "intra-operative complication",
                "never event",
                "retained item",
                "conversion to open",
                "intra-operative arrest",
                "planned destination",
                "recovery destination",
                "ASA physical status"
        ],
        "surgeonOverride": null,
        "surgeonOverrideReason": "",
        "clavienDindoGrade": "",
        "asaPhysicalStatus": null,
        "bloodLossBand": "",
        "estimatedBloodLossMl": null,
        "countsAgreed": ""
    });
    for (key, value) in expected.as_object().unwrap() {
        assert_eq!(result.get(key), Some(value), "{key}");
    }
    assert_eq!(each(&result["firedRules"], "ruleId"), [] as [&str; 0]);
    let flags = &result["additionalFlags"];
    assert_eq!(
        each(flags, "flagId"),
        ["F-DOCUMENTATION-GAP", "F-INCOMPLETE"]
    );
    assert_eq!(each(flags, "priority"), ["low", "medium"]);
}
