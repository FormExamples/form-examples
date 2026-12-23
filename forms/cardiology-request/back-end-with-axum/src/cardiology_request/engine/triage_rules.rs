//! Axis D — triage priority, plus the target timeframe.
//!
//! Matches `front-end-with-svelte/src/lib/engine/triage-rules.ts`.

use super::types::{CardiologyRequest, FiredRule};
use super::utils::{has_typical_angina, is_advanced_nyha, missing_triage_items};

/// A triage rule and the tier it raises the referral to.
struct TriageRule {
    rule_id: &'static str,
    tier: &'static str,
    category: &'static str,
    fires: fn(&CardiologyRequest) -> bool,
    description: &'static str,
}

const TRIAGE_RULES: &[TriageRule] = &[
    TriageRule {
        rule_id: "R-TRIAGE-SUSPECTED-ACS",
        tier: "emergency",
        category: "suspected-acs",
        fires: |r| r.suspected_acs || r.troponin_status == "elevated",
        description: "Suspected acute coronary syndrome — emergency pathway, do not wait for routine clinic.",
    },
    TriageRule {
        rule_id: "R-TRIAGE-EXERTIONAL-SYNCOPE",
        tier: "urgent",
        category: "red-flag",
        fires: |r| r.exertional_syncope,
        description: "Exertional syncope — urgent cardiology review.",
    },
    TriageRule {
        rule_id: "R-TRIAGE-NEW-ONSET-HEART-FAILURE",
        tier: "urgent",
        category: "red-flag",
        fires: |r| r.new_onset_heart_failure || r.bnp_status == "elevated",
        description: "New-onset heart failure or elevated BNP — urgent heart-failure assessment per NICE NG106.",
    },
    TriageRule {
        rule_id: "R-TRIAGE-TYPICAL-ANGINA",
        tier: "urgent",
        category: "red-flag",
        fires: has_typical_angina,
        description: "Typical-angina chest pain — expedited rapid-access chest-pain assessment.",
    },
    TriageRule {
        rule_id: "R-TRIAGE-NYHA-ADVANCED",
        tier: "urgent",
        category: "acuity-signal",
        fires: is_advanced_nyha,
        description: "Advanced (NYHA III/IV) breathlessness — urgent review.",
    },
    TriageRule {
        rule_id: "R-TRIAGE-SYNCOPE",
        tier: "urgent",
        category: "acuity-signal",
        fires: |r| r.symptom_syncope && !r.exertional_syncope,
        description: "Syncope — urgent review until a cardiac cause is excluded.",
    },
    TriageRule {
        rule_id: "R-TRIAGE-EMERGENCY-SETTING",
        tier: "urgent",
        category: "emergency-setting",
        fires: |r| r.setting == "emergency",
        description: "Referred from an emergency setting — at least urgent.",
    },
];

/// The result of grading axis D.
pub struct Triage {
    /// The triage tier (`routine` / `urgent` / `emergency`), or empty while it
    /// cannot be told.
    pub triage_tier: String,
    /// The target timeframe implied by the tier.
    pub target_timeframe: String,
    /// The audit-trail rules that fired.
    pub fired_rules: Vec<FiredRule>,
}

fn tier_rank(tier: &str) -> u8 {
    match tier {
        "routine" => 1,
        "urgent" => 2,
        "emergency" => 3,
        _ => 0,
    }
}

fn target_timeframe(tier: &str) -> &'static str {
    match tier {
        "routine" => "Within 6 weeks",
        "urgent" => "Within 2 weeks",
        "emergency" => "Same day / immediate",
        _ => "",
    }
}

/// Grade axis D — the requested urgency, raised by any rule that fires and never
/// lowered. `routine` needs the urgency and every screening question answered.
#[must_use]
pub fn grade_triage(r: &CardiologyRequest) -> Triage {
    let requested = r.urgency.as_str();
    let mut tier = requested;
    let mut fired_rules: Vec<FiredRule> = Vec::new();

    for rule in TRIAGE_RULES.iter().filter(|rule| (rule.fires)(r)) {
        if tier_rank(rule.tier) > tier_rank(tier) {
            tier = rule.tier;
        }
        fired_rules.push(FiredRule::new(
            rule.rule_id,
            "triage",
            rule.category,
            rule.description,
        ));
    }

    if tier == "routine" && !missing_triage_items(r).is_empty() {
        tier = "";
    }
    if !requested.is_empty() && tier == requested {
        fired_rules.push(FiredRule::new(
            "R-TRIAGE-REQUESTED",
            "triage",
            "requested",
            &format!("The referrer requested {requested} review; the tier is not set below it."),
        ));
    }

    Triage {
        triage_tier: tier.to_string(),
        target_timeframe: target_timeframe(tier).to_string(),
        fired_rules,
    }
}
