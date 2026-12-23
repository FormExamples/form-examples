//! Axis C — request completeness.
//!
//! Matches `front-end-with-svelte/src/lib/engine/completeness-rules.ts`.
//! Completeness is the weighted percentage (0–100, rounded) of mandatory
//! request fields that are present.

use super::types::{CardiologyRequest, FiredRule};

/// A mandatory request field, used to compute Axis C completeness.
struct FieldCheck {
    rule_id: &'static str,
    label: &'static str,
    weight: i32,
    present: fn(&CardiologyRequest) -> bool,
}

/// The mandatory request fields, with the referral reason and clinical question
/// weighted highest (total weight = 14).
const FIELDS: &[FieldCheck] = &[
    FieldCheck {
        rule_id: "R-COMPLETE-REASON",
        label: "referral reason",
        weight: 3,
        present: |r| !r.referral_reason.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-CLINICAL-QUESTION",
        label: "clinical question",
        weight: 3,
        present: |r| !r.clinical_question.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-SERVICE",
        label: "requested service",
        weight: 2,
        present: |r| !r.requested_service.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-PATIENT-NAME",
        label: "patient name",
        weight: 1,
        present: |r| {
            !r.given_name.trim().is_empty() && !r.family_name.trim().is_empty()
        },
    },
    FieldCheck {
        rule_id: "R-COMPLETE-NHS-NUMBER",
        label: "NHS number",
        weight: 1,
        present: |r| !r.nhs_number.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-DOB",
        label: "date of birth",
        weight: 1,
        present: |r| !r.date_of_birth.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-CLINICIAN",
        label: "referring clinician",
        weight: 1,
        present: |r| !r.referring_clinician.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-REFERRAL-DATE",
        label: "referral date",
        weight: 1,
        present: |r| !r.referral_date.trim().is_empty(),
    },
    FieldCheck {
        rule_id: "R-COMPLETE-URGENCY",
        label: "requested urgency",
        weight: 1,
        present: |r| !r.urgency.trim().is_empty(),
    },
];

/// The result of grading axis C.
pub struct Completeness {
    /// The weighted completeness percentage (0–100, rounded).
    pub completeness_percent: i32,
    /// One audit-trail rule for each missing field.
    pub fired_rules: Vec<FiredRule>,
}

/// Grade axis C — request completeness as the weighted percentage of mandatory
/// request fields present, with an audit-trail rule for each missing field.
#[must_use]
pub fn grade_completeness(r: &CardiologyRequest) -> Completeness {
    let mut fired_rules: Vec<FiredRule> = Vec::new();
    let total_weight: i32 = FIELDS.iter().map(|f| f.weight).sum();
    let mut present_weight: i32 = 0;

    for field in FIELDS {
        if (field.present)(r) {
            present_weight += field.weight;
        } else {
            fired_rules.push(FiredRule::new(
                field.rule_id,
                "completeness",
                "missing-field",
                &format!("Missing {}.", field.label),
            ));
        }
    }

    // Round-half-up to match JavaScript's Math.round on non-negative values.
    // The value is a 0-100 percentage, so the f64 -> i32 cast cannot truncate.
    #[allow(clippy::cast_possible_truncation)]
    let completeness_percent =
        ((f64::from(present_weight) / f64::from(total_weight)) * 100.0).round() as i32;

    Completeness {
        completeness_percent,
        fired_rules,
    }
}
