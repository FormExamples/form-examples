//! The composite four-axis vetting engine.
//!
//! Matches `front-end-with-svelte/src/lib/engine/grader.ts`. Pure: no side
//! effects, no network calls, no I/O.

use super::appropriateness_rules::grade_appropriateness;
use super::completeness_rules::grade_completeness;
use super::flagged_issues::detect_flags;
use super::safety_rules::grade_safety;
use super::triage_rules::grade_triage;
use super::types::{CardiologyRequest, FiredRule, GradingResult};
use super::utils::missing_triage_items;

/// Compute the four-axis vetting grade for a cardiology referral request.
///
/// Axis A: referral appropriateness; Axis B: safety / red-flag; Axis C: request
/// completeness percent; Axis D: triage priority + target timeframe. Plus an
/// overall recommendation, the fired-rule audit trail (in firing order), and
/// safety flags.
///
/// Invariant: a red flag (suspected acute coronary syndrome, exertional
/// syncope, new-onset heart failure) drives Axis B to red-flag and
/// auto-escalates Axis D regardless of the other axes. The least-alarming band
/// is only chosen when no rule fires and the safety screen is answered.
#[must_use]
pub fn calculate_grade(request: &CardiologyRequest) -> GradingResult {
    let mut fired_rules: Vec<FiredRule> = Vec::new();

    // Axis A
    let a = grade_appropriateness(request);
    fired_rules.extend(a.fired_rules);

    // Axis B
    let b = grade_safety(request);
    fired_rules.extend(b.fired_rules);

    // Axis C
    let c = grade_completeness(request);
    fired_rules.extend(c.fired_rules);

    // Axis D
    let d = grade_triage(request);
    fired_rules.extend(d.fired_rules);

    let recommendation = derive_recommendation(
        &a.appropriateness_band,
        &b.safety_band,
        c.completeness_percent,
        &d.triage_tier,
    );

    let missing_items = missing_triage_items(request);
    let flags = detect_flags(request);

    GradingResult {
        appropriateness_band: a.appropriateness_band,
        safety_band: b.safety_band,
        completeness_percent: c.completeness_percent,
        triage_tier: d.triage_tier,
        target_timeframe: d.target_timeframe,
        recommendation,
        // A raised band can still rise while a screening question is unanswered.
        provisional: !missing_items.is_empty(),
        missing_items,
        fired_rules,
        flags,
        graded_at: jiff::Timestamp::now().to_string(),
    }
}

/// What the vetting desk should do. A red flag or an emergency is always accepted
/// onto the urgent pathway, never held back by missing paperwork. The desk decides
/// whether to reject, so the engine never recommends it.
#[must_use]
pub fn derive_recommendation(
    appropriateness: &str,
    safety: &str,
    completeness: i32,
    triage: &str,
) -> String {
    let recommendation = if safety == "red-flag" || triage == "emergency" {
        "accept"
    } else if appropriateness == "usually-not-appropriate" {
        "redirect"
    } else if appropriateness != "usually-appropriate"
        || completeness < 50
        || safety.is_empty()
        || triage.is_empty()
    {
        "query-referrer"
    } else {
        "accept"
    };
    recommendation.to_string()
}
