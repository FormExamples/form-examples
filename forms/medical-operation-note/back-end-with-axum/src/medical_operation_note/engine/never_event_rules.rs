//! Never-event rules (NHS England Never Events list, surgical events).

use super::types::{CompositeRisk, FiredRule, OperationNote};

/// The name of a listed never event, from its key.
#[must_use]
pub fn never_event_name(key: &str) -> Option<&'static str> {
    Some(match key {
        "wrong-site" => "Wrong-site surgery",
        "wrong-side" => "Wrong-side surgery",
        "wrong-patient" => "Wrong-patient surgery",
        "wrong-procedure" => "Wrong-procedure surgery",
        "wrong-implant" => "Wrong implant",
        "retained-item" => "Retained foreign object",
        _ => return None,
    })
}

/// The recorded type as a list key, so "wrong site" and "Wrong-Site" are the same.
#[must_use]
pub fn never_event_type(note: &OperationNote) -> String {
    let recorded = note.safety.never_event_type.trim().to_lowercase();
    let mut key = String::with_capacity(recorded.len());
    let mut in_gap = false;
    for c in recorded.chars() {
        let gap = c.is_whitespace() || c == '_';
        if !gap {
            key.push(c);
        } else if !in_gap {
            key.push('-');
        }
        in_gap = gap;
    }
    if key.starts_with("retained") {
        return "retained-item".into();
    }
    key
}

/// A type chosen while the yes/no question is blank still counts.
#[must_use]
pub fn never_event_declared(note: &OperationNote) -> bool {
    let flagged = note.safety.never_event_flagged.as_str();
    flagged == "yes" || (flagged.is_empty() && !never_event_type(note).is_empty())
}

/// Every never event is critical.
#[must_use]
pub fn apply(note: &OperationNote) -> Vec<FiredRule> {
    let mut events: Vec<(String, &str)> = Vec::new();
    if never_event_declared(note) {
        let key = never_event_type(note);
        events.push(match never_event_name(&key) {
            Some(name) => (key, name),
            None => (
                "unspecified".into(),
                "Never event declared, type not specified",
            ),
        });
    }
    if note.safety.retained_item_suspected == "yes"
        && !events.iter().any(|(key, _)| key == "retained-item")
    {
        events.push(("retained-item".into(), "Retained foreign object"));
    }
    events
        .into_iter()
        .map(|(key, name)| FiredRule {
            rule_id: format!("R-NE-{key}"),
            instrument: "never-event".into(),
            grade: "never-event".into(),
            band: CompositeRisk::Critical,
            category: "never-event".into(),
            description: name.into(),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ids(flagged: &str, kind: &str, retained: &str) -> Vec<String> {
        let mut note = OperationNote::default();
        note.safety.never_event_flagged = flagged.into();
        note.safety.never_event_type = kind.into();
        note.safety.retained_item_suspected = retained.into();
        apply(&note).into_iter().map(|r| r.rule_id).collect()
    }

    #[test]
    fn nothing_declared_fires_nothing() {
        assert_eq!(ids("", "", "").len(), 0);
        assert_eq!(ids("no", "wrong-site", "no").len(), 0);
    }

    #[test]
    fn spelling_of_the_type_does_not_matter() {
        assert_eq!(ids("yes", " Wrong  Site ", ""), ["R-NE-wrong-site"]);
        assert_eq!(ids("", "wrong_side", ""), ["R-NE-wrong-side"]);
    }

    #[test]
    fn an_unknown_type_is_unspecified() {
        assert_eq!(ids("yes", "something else", ""), ["R-NE-unspecified"]);
    }

    #[test]
    fn a_retained_item_fires_once() {
        assert_eq!(ids("yes", "Retained swab", "yes"), ["R-NE-retained-item"]);
        assert_eq!(ids("", "", "yes"), ["R-NE-retained-item"]);
    }
}
