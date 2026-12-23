//! Axis B — safety / red-flag.
//!
//! Matches `front-end-with-svelte/src/lib/engine/safety-rules.ts`.

use super::types::{CardiologyRequest, FiredRule};
use super::utils::{has_typical_angina, is_advanced_nyha, missing_safety_items};

/// A safety rule and the band it drives.
struct SafetyRule {
    rule_id: &'static str,
    band: &'static str,
    category: &'static str,
    fires: fn(&CardiologyRequest) -> bool,
    description: &'static str,
}

const SAFETY_RULES: &[SafetyRule] = &[
    SafetyRule {
        rule_id: "R-SAFETY-SUSPECTED-ACS",
        band: "red-flag",
        category: "suspected-acs",
        fires: |r| r.suspected_acs,
        description: "Suspected acute coronary syndrome — divert to the emergency ACS pathway, not a routine cardiology referral.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-EXERTIONAL-SYNCOPE",
        band: "red-flag",
        category: "exertional-syncope",
        fires: |r| r.exertional_syncope,
        description: "Exertional syncope — possible structural or arrhythmic cause requiring urgent assessment.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-NEW-ONSET-HEART-FAILURE",
        band: "red-flag",
        category: "new-onset-heart-failure",
        fires: |r| r.new_onset_heart_failure,
        description: "New-onset heart failure — warrants urgent assessment per NICE NG106.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-ELEVATED-TROPONIN",
        band: "red-flag",
        category: "elevated-troponin",
        fires: |r| r.troponin_status == "elevated",
        description: "Elevated troponin — treat as possible acute coronary syndrome until excluded.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-TYPICAL-ANGINA",
        band: "red-flag",
        category: "red-flag-chest-pain",
        fires: has_typical_angina,
        description: "Typical-angina chest pain — vet for urgent rather than routine review.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-NYHA-ADVANCED",
        band: "caution",
        category: "acuity-signal",
        fires: is_advanced_nyha,
        description: "Advanced (NYHA III/IV) breathlessness — proceed with urgency and caution.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-ELEVATED-BNP",
        band: "caution",
        category: "acuity-signal",
        fires: |r| r.bnp_status == "elevated",
        description: "Elevated BNP / NT-proBNP — supports heart failure; expedite the heart-failure pathway.",
    },
    SafetyRule {
        rule_id: "R-SAFETY-SYNCOPE",
        band: "caution",
        category: "acuity-signal",
        fires: |r| r.symptom_syncope && !r.exertional_syncope,
        description: "Syncope — needs specialist cardiovascular assessment per NICE CG109.",
    },
];

/// The result of grading axis B.
pub struct Safety {
    /// The safety band (`ok` / `caution` / `red-flag`), or empty while a
    /// screening question is unanswered and no rule fires.
    pub safety_band: String,
    /// The audit-trail rules that fired.
    pub fired_rules: Vec<FiredRule>,
}

/// Grade axis B — the worst band that fires. `ok` needs every screening question
/// answered.
#[must_use]
pub fn grade_safety(r: &CardiologyRequest) -> Safety {
    let fired: Vec<&SafetyRule> = SAFETY_RULES.iter().filter(|rule| (rule.fires)(r)).collect();

    if fired.is_empty() {
        if !missing_safety_items(r).is_empty() {
            return Safety {
                safety_band: String::new(),
                fired_rules: Vec::new(),
            };
        }
        return Safety {
            safety_band: "ok".to_string(),
            fired_rules: vec![FiredRule::new(
                "R-SAFETY-OK",
                "safety",
                "no-red-flag",
                "No acute red flag detected from the safety screen.",
            )],
        };
    }

    let band = if fired.iter().any(|rule| rule.band == "red-flag") {
        "red-flag"
    } else {
        "caution"
    };
    Safety {
        safety_band: band.to_string(),
        fired_rules: fired
            .iter()
            .map(|rule| FiredRule::new(rule.rule_id, "safety", rule.category, rule.description))
            .collect(),
    }
}
