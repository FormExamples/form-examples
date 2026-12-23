//! Axis A — response classification.
//!
//! Determines the overall assessment conclusion:
//! - critical: a critical result is present (auto-escalation invariant).
//! - inconclusive: a complete response whose diagnosis category is blank or
//!   "other", with no structured finding.
//! - cardiac-condition: any structured cardiac finding is present, or the
//!   diagnosis category is a cardiac one.
//! - no-abnormality: no cardiac finding and a non-cardiac / no-abnormality
//!   conclusion on a completed assessment.
//! - `""` (shown as Incomplete): no cardiac condition is recorded, but an item
//!   that a no-abnormality conclusion rests on is missing.
//!
//! Rule IDs are stable and identical across every front-end and the back-end.

use super::types::{CardiologyResponse, FiredRule, ResponseClassification};
use super::utils::{
    has_any_cardiac_finding, has_cardiac_diagnosis, has_critical_finding, missing_for_conclusion,
};

/// Classify a response, returning the classification plus the fired rules.
#[must_use]
pub fn classify_response(r: &CardiologyResponse) -> (ResponseClassification, Vec<FiredRule>) {
    let mut fired_rules: Vec<FiredRule> = Vec::new();

    if has_critical_finding(r) {
        fired_rules.push(FiredRule {
            rule_id: "R-CLASS-CRITICAL-01".to_string(),
            axis: "classification".to_string(),
            category: "critical-finding".to_string(),
            description:
                "A critical or unexpected significant cardiac result is present; classified as critical."
                    .to_string(),
        });
        return ("critical".to_string(), fired_rules);
    }

    if has_any_cardiac_finding(r) || has_cardiac_diagnosis(r) {
        fired_rules.push(FiredRule {
            rule_id: "R-CLASS-CARDIAC-01".to_string(),
            axis: "classification".to_string(),
            category: "cardiac-condition".to_string(),
            description:
                "One or more structured cardiac findings or a cardiac diagnosis are present; classified as a cardiac condition."
                    .to_string(),
        });
        return ("cardiac-condition".to_string(), fired_rules);
    }

    // Nothing abnormal is recorded, but the evidence for that conclusion is not all there.
    if !missing_for_conclusion(r).is_empty() {
        fired_rules.push(FiredRule {
            rule_id: "R-CLASS-INCOMPLETE-01".to_string(),
            axis: "classification".to_string(),
            category: "incomplete-response".to_string(),
            description:
                "No cardiac condition is recorded, but the response is incomplete; response classification withheld."
                    .to_string(),
        });
        return (String::new(), fired_rules);
    }

    if r.primary_diagnosis_category == "non-cardiac"
        || r.primary_diagnosis_category == "no-abnormality"
        || r.non_cardiac_cause
    {
        fired_rules.push(FiredRule {
            rule_id: "R-CLASS-NONE-01".to_string(),
            axis: "classification".to_string(),
            category: "no-abnormality".to_string(),
            description:
                "No structured cardiac finding and a non-cardiac / no-abnormality conclusion; classified as no abnormality."
                    .to_string(),
        });
        return ("no-abnormality".to_string(), fired_rules);
    }

    // The response is complete, but its diagnosis is narrative only, or "other": not concluded.
    fired_rules.push(FiredRule {
        rule_id: "R-CLASS-INCONCLUSIVE-02".to_string(),
        axis: "classification".to_string(),
        category: "no-diagnosis".to_string(),
        description:
            "The diagnosis category is blank or \"other\", and no structured finding was recorded; classified as inconclusive."
                .to_string(),
    });
    ("inconclusive".to_string(), fired_rules)
}
