//! Anaesthetic-event rules.

use super::types::{CompositeRisk, FiredRule, OperationNote};

/// The recorded event's name and band; one not on the list is treated as "other".
#[must_use]
pub fn anaesthetic_event(note: &OperationNote) -> Option<(&str, CompositeRisk)> {
    Some(match note.anaesthesia.anaesthetic_event.as_str() {
        "" | "none" => return None,
        "failed-intubation" => ("Failed intubation", CompositeRisk::HighRisk),
        "awareness" => ("Awareness under anaesthesia", CompositeRisk::HighRisk),
        "anaphylaxis" => ("Anaphylaxis", CompositeRisk::HighRisk),
        "malignant-hyperthermia" => ("Malignant hyperthermia", CompositeRisk::Critical),
        "sux-apnoea" => ("Suxamethonium apnoea", CompositeRisk::HighRisk),
        "aspiration" => ("Pulmonary aspiration", CompositeRisk::HighRisk),
        "cardiac-arrest" => ("Cardiac arrest", CompositeRisk::Critical),
        "dental-injury" => ("Dental injury", CompositeRisk::Complicated),
        "hypotension" => (
            "Sustained intra-operative hypotension",
            CompositeRisk::Complicated,
        ),
        "other" => ("Other anaesthetic event", CompositeRisk::Complicated),
        unlisted => (unlisted, CompositeRisk::Complicated),
    })
}

/// The recorded anaesthetic event, and an arrest in theatre.
#[must_use]
pub fn apply(note: &OperationNote) -> Vec<FiredRule> {
    let mut fired = Vec::new();
    let mut fire = |id: &str, band: CompositeRisk, description: &str| {
        fired.push(FiredRule {
            rule_id: format!("R-AE-{id}"),
            instrument: "anaesthetic-event".into(),
            grade: if band == CompositeRisk::Complicated {
                "minor".into()
            } else {
                "major".into()
            },
            band,
            category: "anaesthetic-event".into(),
            description: description.into(),
        });
    };
    if let Some((name, band)) = anaesthetic_event(note) {
        fire(&note.anaesthesia.anaesthetic_event, band, name);
    }
    if note.safety.intra_op_arrest == "yes" {
        fire(
            "intra-op-arrest",
            CompositeRisk::Critical,
            "Intra-operative cardiac or respiratory arrest",
        );
    }
    fired
}

#[cfg(test)]
mod tests {
    use super::*;

    fn band(event: &str) -> Option<CompositeRisk> {
        let mut note = OperationNote::default();
        note.anaesthesia.anaesthetic_event = event.into();
        apply(&note).first().map(|r| r.band)
    }

    #[test]
    fn bands() {
        assert_eq!(band(""), None);
        assert_eq!(band("none"), None);
        assert_eq!(band("hypotension"), Some(CompositeRisk::Complicated));
        assert_eq!(band("unlisted"), Some(CompositeRisk::Complicated));
        assert_eq!(band("anaphylaxis"), Some(CompositeRisk::HighRisk));
        assert_eq!(
            band("malignant-hyperthermia"),
            Some(CompositeRisk::Critical)
        );
    }

    #[test]
    fn an_arrest_is_critical() {
        let mut note = OperationNote::default();
        note.safety.intra_op_arrest = "yes".into();
        assert_eq!(apply(&note)[0].rule_id, "R-AE-intra-op-arrest");
        assert_eq!(apply(&note)[0].band, CompositeRisk::Critical);
    }
}
