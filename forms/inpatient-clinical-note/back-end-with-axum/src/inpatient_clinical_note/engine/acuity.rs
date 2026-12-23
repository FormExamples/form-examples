//! Clinical acuity engine: max-band over NEWS2 and the deterioration markers.
//!
//! Every rule that fires proposes a band; the worst proposed band wins.
//! The band never falls below a fired rule's band — so adding a rule can only
//! raise acuity, never lower it. `Stable` is given only when every scored item is
//! recorded; until then the band is `Incomplete`. See `doc/acuity-rules.md` for
//! the justification of each rule.

use super::news2::{effective_news2, Effective};
use super::types::{AcuityBand, FiredRule, InpatientClinicalNote};

/// The acuity engine's output.
#[derive(Clone, Debug)]
pub struct AcuityResult {
    /// The computed band, `Incomplete` while `Stable` is withheld.
    pub band: AcuityBand,
    /// Whether a missing item could still raise the band.
    pub provisional: bool,
    /// The scored items that are not recorded, in form order.
    pub missing: Vec<&'static str>,
    /// Every rule that fired, in order.
    pub fired_rules: Vec<FiredRule>,
    /// The NEWS2 totals the band was computed from.
    pub news2: Effective,
}

fn rule(id: &str, band: AcuityBand, category: &str, description: String) -> FiredRule {
    FiredRule {
        id: id.to_owned(),
        engine: "acuity".to_owned(),
        component: "acuity".to_owned(),
        band: Some(band),
        category: category.to_owned(),
        description,
    }
}

/// The scored items that are not recorded, in form order (spec §5.3). Any of them
/// could still raise the band. An investigation row counts once it holds a result.
#[must_use]
pub fn missing_acuity_items(note: &InpatientClinicalNote) -> Vec<&'static str> {
    let obs = &note.observations;
    let not_applicable = obs.news2_applicable == "no";
    let unmarked_result = note.investigations.iter().any(|r| {
        r.abnormal.is_empty()
            && !(r.result_date.trim().is_empty() && r.result_summary.trim().is_empty())
    });
    [
        ("NEWS2 (recorded as not applicable)", not_applicable),
        (
            "NEWS2 total",
            !not_applicable && effective_news2(obs).effective.is_none(),
        ),
        ("NEWS2 trend", !not_applicable && obs.news2_trend.is_empty()),
        (
            "whether each investigation result is abnormal",
            unmarked_result,
        ),
        (
            "new oxygen requirement",
            note.new_oxygen_requirement.is_empty(),
        ),
        ("new confusion", note.new_confusion.is_empty()),
        (
            "level of consciousness (ACVPU)",
            note.new_confusion == "yes" && obs.acvpu.is_empty(),
        ),
        ("sepsis screen", note.sepsis_screen.is_empty()),
        ("arrest call", note.arrest_call.is_empty()),
        (
            "critical-care referral",
            note.critical_care_referral.is_empty(),
        ),
        ("new organ support", note.new_organ_support.is_empty()),
    ]
    .into_iter()
    .filter(|(_, missing)| *missing)
    .map(|(label, _)| label)
    .collect()
}

/// Evaluate every acuity rule (spec §5.2).
#[must_use]
#[allow(clippy::too_many_lines)] // linear clinical rule list; splitting adds indirection, not clarity
pub fn evaluate_acuity(note: &InpatientClinicalNote) -> AcuityResult {
    let news2 = effective_news2(&note.observations);
    // Without a total, the sum of the recorded parameters is the lowest it can be.
    let total = news2.effective.unwrap_or(news2.lowest);
    let shown = if news2.effective.is_some() {
        total.to_string()
    } else {
        format!("at least {total}")
    };
    let mut fired_rules: Vec<FiredRule> = Vec::new();
    let mut worst = AcuityBand::Stable;

    let mut fire = |r: FiredRule, worst: &mut AcuityBand| {
        if let Some(b) = r.band {
            *worst = (*worst).max(b);
        }
        fired_rules.push(r);
    };

    // NEWS2-driven rules. The low-risk rule needs a total, and a patient NEWS2
    // applies to; the others can fire on part of an observation set.
    if total >= 9 {
        fire(
            rule(
                "A-NEWS2-CRITICAL",
                AcuityBand::Critical,
                "news2",
                format!("NEWS2 {shown} — at or above the critical threshold of 9"),
            ),
            &mut worst,
        );
    } else if total >= 7 {
        fire(
                rule(
                    "A-NEWS2-HIGH",
                    AcuityBand::Escalate,
                    "news2",
                    format!("NEWS2 {shown} — RCP high-risk band, emergency assessment by a critical-care-competent team"),
                ),
                &mut worst,
            );
    } else if total >= 5 {
        fire(
                rule(
                    "A-NEWS2-MEDIUM",
                    AcuityBand::Watch,
                    "news2",
                    format!("NEWS2 {shown} — RCP medium-risk band, urgent review by a clinician competent in acute illness"),
                ),
                &mut worst,
            );
    } else if news2.effective.is_some()
        && note.observations.news2_applicable != "no"
        && !news2.any_parameter_scores_three
    {
        fire(
            rule(
                "A-NEWS2-LOW",
                AcuityBand::Stable,
                "news2",
                format!("NEWS2 {shown} — RCP low-risk band, no single parameter scoring 3"),
            ),
            &mut worst,
        );
    }

    if news2.any_parameter_scores_three && total < 7 {
        fire(
                rule(
                    "A-NEWS2-SINGLE-3",
                    AcuityBand::Watch,
                    "news2",
                    "A single NEWS2 parameter scores 3 — RCP low-medium band, review regardless of the aggregate".to_owned(),
                ),
                &mut worst,
            );
    }

    if note.observations.news2_trend == "worsening" {
        fire(
            rule(
                "A-NEWS2-TREND",
                AcuityBand::Watch,
                "news2",
                "NEWS2 trend is worsening — a rising score predicts deterioration better than a single reading".to_owned(),
            ),
            &mut worst,
        );
    }

    // Deterioration markers, independent of the aggregate.
    if note.new_oxygen_requirement == "yes" {
        fire(
            rule(
                "A-NEW-OXYGEN",
                AcuityBand::Escalate,
                "deterioration-marker",
                "New oxygen requirement recorded".to_owned(),
            ),
            &mut worst,
        );
    }

    if note.new_confusion == "yes"
        && !note.observations.acvpu.is_empty()
        && note.observations.acvpu != "alert"
    {
        fire(
            rule(
                "A-NEW-CONFUSION",
                AcuityBand::Escalate,
                "deterioration-marker",
                "New confusion with an ACVPU below Alert — a core delirium and sepsis marker"
                    .to_owned(),
            ),
            &mut worst,
        );
    }

    if note.sepsis_screen == "positive" {
        fire(
            rule(
                "A-SEPSIS",
                AcuityBand::Escalate,
                "deterioration-marker",
                "Sepsis screen positive — NICE NG51 requires senior review and the sepsis pathway"
                    .to_owned(),
            ),
            &mut worst,
        );
    }

    if note
        .investigations
        .iter()
        .any(|r| r.abnormal == "yes" && r.actioned != "yes")
    {
        fire(
            rule(
                "A-ABNORMAL-UNRESOLVED",
                AcuityBand::Escalate,
                "deterioration-marker",
                "An abnormal investigation result has not been actioned".to_owned(),
            ),
            &mut worst,
        );
    }

    if !note.arrest_call.is_empty() && note.arrest_call != "none" {
        fire(
            rule(
                "A-ARREST",
                AcuityBand::Critical,
                "deterioration-marker",
                format!("Arrest call recorded ({})", note.arrest_call),
            ),
            &mut worst,
        );
    }

    if note.critical_care_referral == "yes" {
        fire(
            rule(
                "A-CRITICAL-CARE",
                AcuityBand::Critical,
                "deterioration-marker",
                "Critical-care outreach or ICU referral made".to_owned(),
            ),
            &mut worst,
        );
    }

    if !note.new_organ_support.is_empty() && note.new_organ_support != "none" {
        fire(
            rule(
                "A-ORGAN-SUPPORT",
                AcuityBand::Critical,
                "deterioration-marker",
                format!(
                    "New organ support started ({}) — level 2 or 3 care by definition",
                    note.new_organ_support
                ),
            ),
            &mut worst,
        );
    }

    let missing = missing_acuity_items(note);
    let band = if worst == AcuityBand::Stable && !missing.is_empty() {
        AcuityBand::Incomplete
    } else {
        worst
    };
    AcuityResult {
        band,
        // Nothing is worse than critical, so a missing item cannot change it.
        provisional: !missing.is_empty()
            && matches!(band, AcuityBand::Watch | AcuityBand::Escalate),
        missing,
        fired_rules,
        news2,
    }
}
