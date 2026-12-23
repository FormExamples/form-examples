//! Clavien–Dindo complication rules.
//!
//! Dindo D, Demartines N, Clavien PA. Ann Surg 2004;240(2):205-213.

use super::types::{ClavienDindo, CompositeRisk, FiredRule, OperationNote};

/// The recorded grade; a complication with no grade is at least "complicated".
#[must_use]
pub fn apply(note: &OperationNote) -> Vec<FiredRule> {
    let (grade, band, meaning) = match note.safety.clavien_dindo_grade {
        ClavienDindo::NotRecorded | ClavienDindo::Zero => return ungraded(note),
        ClavienDindo::I => (
            "I",
            CompositeRisk::Complicated,
            "Deviation from the normal course needing at most simple drugs such as antiemetics or analgesics",
        ),
        ClavienDindo::II => (
            "II",
            CompositeRisk::Complicated,
            "Drug treatment required, including blood transfusion and parenteral nutrition",
        ),
        ClavienDindo::IIIa => (
            "IIIa",
            CompositeRisk::HighRisk,
            "Intervention not under general anaesthesia",
        ),
        ClavienDindo::IIIb => (
            "IIIb",
            CompositeRisk::HighRisk,
            "Intervention under general anaesthesia",
        ),
        ClavienDindo::IVa => (
            "IVa",
            CompositeRisk::Critical,
            "Life-threatening: single-organ dysfunction",
        ),
        ClavienDindo::IVb => (
            "IVb",
            CompositeRisk::Critical,
            "Life-threatening: multi-organ dysfunction",
        ),
        ClavienDindo::V => ("V", CompositeRisk::Critical, "Death of the patient"),
    };
    vec![FiredRule {
        rule_id: format!("R-CD-{grade}"),
        instrument: "clavien-dindo".into(),
        grade: grade.into(),
        band,
        category: "complication".into(),
        description: format!("Clavien–Dindo {grade}: {meaning}"),
    }]
}

fn ungraded(note: &OperationNote) -> Vec<FiredRule> {
    if note.safety.intra_op_complication != "yes" {
        return Vec::new();
    }
    vec![FiredRule {
        rule_id: "R-CD-ungraded".into(),
        instrument: "clavien-dindo".into(),
        grade: "ungraded".into(),
        band: CompositeRisk::Complicated,
        category: "complication".into(),
        description: "Intra-operative complication with no Clavien–Dindo grade".into(),
    }]
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fired(grade: ClavienDindo, complication: &str) -> Vec<FiredRule> {
        let mut note = OperationNote::default();
        note.safety.clavien_dindo_grade = grade;
        note.safety.intra_op_complication = complication.into();
        apply(&note)
    }

    #[test]
    fn no_grade_and_no_complication_fires_nothing() {
        assert_eq!(fired(ClavienDindo::NotRecorded, "").len(), 0);
        assert_eq!(fired(ClavienDindo::Zero, "no").len(), 0);
    }

    #[test]
    fn a_complication_with_no_grade_is_complicated() {
        assert_eq!(fired(ClavienDindo::Zero, "yes")[0].rule_id, "R-CD-ungraded");
    }

    #[test]
    fn bands_follow_the_published_grades() {
        for (grade, band) in [
            (ClavienDindo::I, CompositeRisk::Complicated),
            (ClavienDindo::II, CompositeRisk::Complicated),
            (ClavienDindo::IIIa, CompositeRisk::HighRisk),
            (ClavienDindo::IIIb, CompositeRisk::HighRisk),
            (ClavienDindo::IVa, CompositeRisk::Critical),
            (ClavienDindo::IVb, CompositeRisk::Critical),
            (ClavienDindo::V, CompositeRisk::Critical),
        ] {
            assert_eq!(fired(grade, "yes")[0].band, band);
        }
    }
}
