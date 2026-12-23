//! Holds this engine to the front end's.
//!
//! `examples/personas.json` records what `front-end-with-html/js/` gives for each
//! persona; `bin/test-personas` keeps that file true. This engine must give the
//! same scores, bands, rules, flags and text, so a rule changed in one place only
//! fails here. Do not relax the comparison: port the rule.

use inpatient_clinical_note::engine::{grade, InpatientClinicalNote};
use serde_json::{json, Value};

const PERSONAS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../examples/personas.json");

/// Questions no rule or flag reads, which the engine's input therefore leaves out.
const NOT_GRADED: &[&str] = &[
    "header.hospitalName",
    "header.wardName",
    "header.bedNumber",
    "header.authorRegistrationNumber",
    "header.parentSpecialty",
    "header.responsibleConsultantName",
    "header.consultQuestion",
    "header.consultRequestingTeam",
    "header.procedurePerformed",
    "header.procedureDetail",
    "header.procedureConsent",
    "header.procedureComplications",
    "header.transferFromWard",
    "header.transferToWard",
    "header.transferReason",
    "admission.patientName",
    "admission.nhsNumber",
    "admission.hospitalMrn",
    "admission.birthDate",
    "admission.sex",
    "admission.admittingSpecialty",
    "admission.admissionMethod",
    "admission.admissionReason",
    "interval.overnightEvents",
    "interval.patientReportedSymptoms",
    "interval.nursingConcerns",
    "interval.painScore",
    "interval.sleepQuality",
    "interval.oralIntake",
    "interval.bowelsLastOpened",
    "interval.mobilityStatus",
    "observations.observedAt",
    "observations.oxygenFlowLitresPerMinute",
    "observations.diastolicBloodPressure",
    "observations.news2NotApplicableReason",
    "medications.medicinesReconciliationStatus",
    "risks.vteProphylaxis",
    "risks.vteNotes",
    "risks.fallsRisk",
    "risks.fallsInterventions",
    "risks.pressureUlcerRisk",
    "risks.skinIntegrity",
    "risks.pressureUlcerGrade",
    "risks.pressureUlcerSites",
    "risks.deliriumScreen",
    "risks.delirium4atScore",
    "risks.deliriumNotes",
    "risks.nutritionScreen",
    "risks.mustScore",
    "risks.nutritionPlan",
    "risks.infectionStatus",
    "risks.isolationStatus",
    "risks.organism",
    "risks.safeguardingConcern",
    "risks.safeguardingNotes",
    "risks.safeguardingReferralMade",
    "assessment.differentialDiagnosis",
    "assessment.responseToTreatment",
    "planning.respectStatus",
    "planning.dnacprStatus",
    "planning.seniorReviewNeeded",
    "planning.dischargePlanningNotes",
    "signOff.capacityNotes",
    "signOff.attestationText",
    "signOff.electronicSignature",
];

/// The front end's state as the engine's input: the lists the engine only counts
/// become counts, and an unanswered choice becomes `null`. A field that is neither
/// an input nor in `NOT_GRADED` fails the test, so nothing is dropped unseen.
fn input(state: &Value) -> InpatientClinicalNote {
    let mut fields = serde_json::to_value(InpatientClinicalNote::default()).unwrap();
    for (section, answers) in state.as_object().unwrap() {
        for (field, answer) in answers.as_object().unwrap() {
            let path = format!("{section}.{field}");
            let answered = answer.as_str().is_some_and(|text| !text.trim().is_empty());
            match path.as_str() {
                _ if section == "examination" => {
                    if answered {
                        fields["examinationDocumented"] = true.into();
                    }
                }
                "problems.rows" => fields["problemCount"] = answer.as_array().unwrap().len().into(),
                "planning.jobs" => fields["jobCount"] = answer.as_array().unwrap().len().into(),
                "investigations.rows" | "medications.rows" => fields[section] = answer.clone(),
                "header.noteType" | "signOff.authorOverrideAcuity" => {
                    fields[field] = if answered {
                        answer.clone()
                    } else {
                        Value::Null
                    };
                }
                _ => {
                    let slots = if section == "observations" {
                        &mut fields[section]
                    } else {
                        &mut fields
                    };
                    if slots.get(field).is_some() {
                        slots[field] = answer.clone();
                    } else {
                        assert!(NOT_GRADED.contains(&path.as_str()), "no input for {path}");
                    }
                }
            }
        }
    }
    serde_json::from_value(fields).unwrap()
}

/// The grade in the front end's shape, which writes "no band" as an empty string
/// and also lists the documented components.
fn graded(note: &InpatientClinicalNote) -> Value {
    let mut result = serde_json::to_value(grade(note)).unwrap();
    for rule in result["firedRules"].as_array_mut().unwrap() {
        if rule["band"].is_null() {
            rule["band"] = "".into();
        }
    }
    let components = result["componentStatuses"].as_array().unwrap();
    result["documentedComponents"] = components
        .iter()
        .filter(|status| status["present"] == true)
        .map(|status| status["component"].clone())
        .collect();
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
                expected.contains_key(key),
                "{name}: the front end has no {key}"
            );
        }
    }
}

#[test]
fn a_blank_form_grades_as_the_front_end_does() {
    let result = graded(&InpatientClinicalNote::default());
    let expected = json!({
        "status": "incomplete",
        "completenessPercent": 0,
        "acuityBand": "",
        "computedAcuityBand": "",
        "acuityOverridden": false,
        "acuityProvisional": false,
        "news2Total": null,
        "news2DerivedTotal": null,
        "documentedRequired": 0,
        "totalRequired": 9
    });
    for (key, value) in expected.as_object().unwrap() {
        assert_eq!(result.get(key), Some(value), "{key}");
    }
    assert_eq!(each(&result["firedRules"], "id"), ["R-COMPLETENESS-01"]);
    let flags = &result["flags"];
    assert_eq!(
        each(flags, "id"),
        [
            "F-NO-PLAN-001",
            "F-ACUITY-INCOMPLETE-001",
            "F-INCOMPLETE-ENTRY-001"
        ]
    );
    assert_eq!(each(flags, "priority"), ["high", "medium", "low"]);
    assert_eq!(
        flags[1]["description"],
        "The acuity band is not given, because \"Stable\" needs every scored item. \
         Not recorded: NEWS2 total, NEWS2 trend, new oxygen requirement, new confusion, \
         sepsis screen, arrest call, critical-care referral, new organ support."
    );
}
