//! Conversion to open, recovery destination and ASA physical status.

use super::types::{CompositeRisk, FiredRule, OperationNote};

/// Recovery destinations, least intensive first.
const DESTINATIONS: [&str; 6] = ["day-case", "ward", "pacu", "enhanced-care", "hdu", "icu"];

fn intensity(destination: &str) -> Option<usize> {
    DESTINATIONS.iter().position(|d| *d == destination)
}

/// True when the patient went somewhere more intensive than planned. HDU or ICU
/// with no plan recorded counts as unplanned.
#[must_use]
pub fn is_unplanned_step_up(note: &OperationNote) -> bool {
    let actual = note.post_op.recovery_destination.as_str();
    let planned = note.post_op.pre_op_planned_destination.as_str();
    if planned.is_empty() {
        return actual == "hdu" || actual == "icu";
    }
    !actual.is_empty() && intensity(actual) > intensity(planned)
}

/// Conversion to open, an unplanned step-up or planned enhanced care, and ASA III
/// or worse.
#[must_use]
pub fn apply(note: &OperationNote) -> Vec<FiredRule> {
    let mut fired = Vec::new();
    if note.safety.conversion_to_open == "yes" {
        fired.push(FiredRule {
            rule_id: "R-CONVERSION-TO-OPEN".into(),
            instrument: "conversion".into(),
            grade: "converted".into(),
            band: CompositeRisk::HighRisk,
            category: "approach".into(),
            description: "Planned minimally-invasive case converted to open".into(),
        });
    }
    let actual = note.post_op.recovery_destination.as_str();
    if is_unplanned_step_up(note) {
        let planned = match note.post_op.pre_op_planned_destination.as_str() {
            "" => "destination not recorded",
            planned => planned,
        };
        fired.push(FiredRule {
            rule_id: "R-UNPLANNED-STEP-UP".into(),
            instrument: "composite".into(),
            grade: "unplanned".into(),
            band: CompositeRisk::HighRisk,
            category: "disposition".into(),
            description: format!("Recovery in {actual}, planned {planned}"),
        });
    } else if actual == "enhanced-care" {
        fired.push(FiredRule {
            rule_id: "R-PLANNED-ENHANCED-CARE".into(),
            instrument: "composite".into(),
            grade: "planned".into(),
            band: CompositeRisk::Complicated,
            category: "disposition".into(),
            description: "Planned step-up to enhanced care".into(),
        });
    }
    let asa = match note.summary.asa_physical_status {
        Some(3) => Some((3, "III", CompositeRisk::Complicated)),
        Some(4) => Some((4, "IV", CompositeRisk::HighRisk)),
        Some(5) => Some((5, "V", CompositeRisk::Critical)),
        Some(6) => Some((6, "VI", CompositeRisk::Critical)),
        _ => None,
    };
    if let Some((number, grade, band)) = asa {
        fired.push(FiredRule {
            rule_id: format!("R-ASA-{number}"),
            instrument: "asa".into(),
            grade: grade.into(),
            band,
            category: "asa".into(),
            description: format!("ASA physical status {grade}"),
        });
    }
    fired
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ids(planned: &str, actual: &str) -> Vec<String> {
        let mut note = OperationNote::default();
        note.post_op.pre_op_planned_destination = planned.into();
        note.post_op.recovery_destination = actual.into();
        apply(&note).into_iter().map(|r| r.rule_id).collect()
    }

    #[test]
    fn only_a_more_intensive_destination_is_a_step_up() {
        assert_eq!(ids("ward", "icu"), ["R-UNPLANNED-STEP-UP"]);
        assert_eq!(ids("icu", "ward").len(), 0);
        assert_eq!(ids("hdu", "hdu").len(), 0);
        assert_eq!(ids("ward", "").len(), 0);
    }

    #[test]
    fn critical_care_with_no_plan_is_a_step_up() {
        assert_eq!(ids("", "hdu"), ["R-UNPLANNED-STEP-UP"]);
        assert_eq!(ids("", "ward").len(), 0);
    }

    #[test]
    fn planned_enhanced_care_is_complicated() {
        assert_eq!(
            ids("enhanced-care", "enhanced-care"),
            ["R-PLANNED-ENHANCED-CARE"]
        );
    }

    #[test]
    fn asa_bands() {
        for (asa, band) in [
            (2, None),
            (3, Some(CompositeRisk::Complicated)),
            (4, Some(CompositeRisk::HighRisk)),
            (5, Some(CompositeRisk::Critical)),
            (6, Some(CompositeRisk::Critical)),
        ] {
            let mut note = OperationNote::default();
            note.summary.asa_physical_status = Some(asa);
            assert_eq!(apply(&note).first().map(|r| r.band), band);
        }
    }
}
