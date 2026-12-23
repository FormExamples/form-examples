//! Swab, needle and instrument count rules.

use super::types::{CompositeRisk, FiredRule, OperationNote};

/// The state of one count at sign-out.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CountState {
    /// Agreed, with no difference between the numbers.
    Agreed,
    /// Not answered.
    Unconfirmed,
    /// Recorded as not agreed.
    Disagreed,
    /// The first and final numbers differ without an explanation.
    Mismatch,
    /// The numbers differ, but the count was agreed and the resolution written.
    Explained,
}

/// One of the three counts, as recorded.
struct Count<'a> {
    id: &'static str,
    label: &'static str,
    first: Option<i32>,
    last: Option<i32>,
    agreed: &'a str,
}

fn counts(note: &OperationNote) -> [Count<'_>; 3] {
    let s = &note.safety;
    [
        Count {
            id: "swab",
            label: "Swab count",
            first: s.swab_count_first,
            last: s.swab_count_final,
            agreed: &s.swab_count_agreed,
        },
        Count {
            id: "needle",
            label: "Needle count",
            first: s.needle_count_first,
            last: s.needle_count_final,
            agreed: &s.needle_count_agreed,
        },
        Count {
            id: "instrument",
            label: "Instrument count",
            first: s.instrument_count_first,
            last: s.instrument_count_final,
            agreed: &s.instrument_count_agreed,
        },
    ]
}

/// Numbers that differ are a discrepancy whatever "agreed" says; "explained"
/// needs both an agreed count and a written resolution.
fn state(count: &Count<'_>, note: &OperationNote) -> CountState {
    if count.agreed == "no" {
        return CountState::Disagreed;
    }
    let agreed = count.agreed == "yes";
    let differs = matches!((count.first, count.last), (Some(a), Some(b)) if a != b);
    let resolved = !note.safety.count_discrepancy_resolution.trim().is_empty();
    match (differs, agreed) {
        (true, true) if resolved => CountState::Explained,
        (true, _) => CountState::Mismatch,
        (false, true) => CountState::Agreed,
        (false, false) => CountState::Unconfirmed,
    }
}

/// `yes` only when all three counts are agreed; `no` when any one is not.
#[must_use]
pub fn counts_agreed(note: &OperationNote) -> &'static str {
    let states = counts(note).map(|c| state(&c, note));
    if states
        .iter()
        .any(|s| matches!(s, CountState::Disagreed | CountState::Mismatch))
    {
        "no"
    } else if states.contains(&CountState::Unconfirmed) {
        ""
    } else {
        "yes"
    }
}

/// A count that is not agreed, or that changed, at sign-out.
#[must_use]
pub fn apply(note: &OperationNote) -> Vec<FiredRule> {
    let shown = |n: Option<i32>| n.map_or_else(|| "not recorded".to_owned(), |n| n.to_string());
    let mut fired = Vec::new();
    for count in counts(note) {
        let (grade, band, text) = match state(&count, note) {
            CountState::Agreed | CountState::Unconfirmed => continue,
            CountState::Disagreed => (
                "disagreed",
                CompositeRisk::Critical,
                "not agreed at sign-out",
            ),
            CountState::Mismatch => (
                "mismatch",
                CompositeRisk::Critical,
                "differs between first and final",
            ),
            CountState::Explained => (
                "explained",
                CompositeRisk::HighRisk,
                "differed and was resolved",
            ),
        };
        fired.push(FiredRule {
            rule_id: format!("R-COUNT-{}-{grade}", count.id),
            instrument: "counts".into(),
            grade: grade.into(),
            band,
            category: "count".into(),
            description: format!(
                "{} {text} (first {}, final {})",
                count.label,
                shown(count.first),
                shown(count.last)
            ),
        });
    }
    fired
}

#[cfg(test)]
mod tests {
    use super::*;

    fn agreed() -> OperationNote {
        let mut note = OperationNote::default();
        note.safety.swab_count_agreed = "yes".into();
        note.safety.needle_count_agreed = "yes".into();
        note.safety.instrument_count_agreed = "yes".into();
        note
    }

    #[test]
    fn all_agreed_fires_nothing() {
        assert_eq!(counts_agreed(&agreed()), "yes");
        assert_eq!(apply(&agreed()).len(), 0);
    }

    #[test]
    fn an_unanswered_count_is_neither_agreed_nor_disagreed() {
        let mut note = agreed();
        note.safety.needle_count_agreed = String::new();
        assert_eq!(counts_agreed(&note), "");
        assert_eq!(apply(&note).len(), 0);
    }

    #[test]
    fn a_count_not_agreed_is_critical() {
        let mut note = agreed();
        note.safety.instrument_count_agreed = "no".into();
        assert_eq!(counts_agreed(&note), "no");
        let fired = apply(&note);
        assert_eq!(fired[0].rule_id, "R-COUNT-instrument-disagreed");
        assert_eq!(fired[0].band, CompositeRisk::Critical);
    }

    #[test]
    fn numbers_that_differ_need_a_written_resolution() {
        let mut note = agreed();
        note.safety.swab_count_first = Some(20);
        note.safety.swab_count_final = Some(19);
        assert_eq!(apply(&note)[0].rule_id, "R-COUNT-swab-mismatch");
        note.safety.count_discrepancy_resolution = "Found under the drape".into();
        assert_eq!(apply(&note)[0].rule_id, "R-COUNT-swab-explained");
        assert_eq!(counts_agreed(&note), "yes");
    }
}
