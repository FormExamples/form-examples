//! Which of the questions that can raise the composite band are unanswered.

use super::types::{ClavienDindo, OperationNote};

/// Every unanswered question that can raise the composite band above routine.
#[must_use]
pub fn unanswered_items(note: &OperationNote) -> Vec<String> {
    let s = &note.safety;
    let complication_ungraded = s.intra_op_complication == "yes"
        && matches!(
            s.clavien_dindo_grade,
            ClavienDindo::NotRecorded | ClavienDindo::Zero
        );
    [
        (
            "anaesthetic event",
            note.anaesthesia.anaesthetic_event.is_empty(),
        ),
        ("swab count agreed", s.swab_count_agreed.is_empty()),
        ("needle count agreed", s.needle_count_agreed.is_empty()),
        (
            "instrument count agreed",
            s.instrument_count_agreed.is_empty(),
        ),
        ("estimated blood loss", s.estimated_blood_loss_ml.is_none()),
        ("red cell units", s.transfusion_prbc_units.is_none()),
        (
            "massive haemorrhage protocol",
            s.massive_haemorrhage_protocol_activated.is_empty(),
        ),
        (
            "intra-operative complication",
            s.intra_op_complication.is_empty(),
        ),
        ("Clavien–Dindo grade", complication_ungraded),
        ("never event", s.never_event_flagged.is_empty()),
        ("retained item", s.retained_item_suspected.is_empty()),
        ("conversion to open", s.conversion_to_open.is_empty()),
        ("intra-operative arrest", s.intra_op_arrest.is_empty()),
        (
            "planned destination",
            note.post_op.pre_op_planned_destination.is_empty(),
        ),
        (
            "recovery destination",
            note.post_op.recovery_destination.is_empty(),
        ),
        (
            "ASA physical status",
            note.summary.asa_physical_status.is_none(),
        ),
    ]
    .into_iter()
    .filter(|(_, unanswered)| *unanswered)
    .map(|(label, _)| label.to_owned())
    .collect()
}

/// The first eight names, then a count, so the text fits the stored description.
#[must_use]
pub fn list_items(items: &[String]) -> String {
    match items.split_at_checked(8) {
        Some((shown, rest)) if !rest.is_empty() => {
            format!("{} and {} more", shown.join(", "), rest.len())
        }
        _ => items.join(", "),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_blank_note_lists_every_question_but_the_grade() {
        assert_eq!(unanswered_items(&OperationNote::default()).len(), 15);
    }

    #[test]
    fn a_complication_needs_a_grade_above_zero() {
        let mut note = OperationNote::default();
        note.safety.intra_op_complication = "yes".into();
        note.safety.clavien_dindo_grade = ClavienDindo::Zero;
        assert!(unanswered_items(&note).contains(&"Clavien–Dindo grade".to_owned()));
        note.safety.clavien_dindo_grade = ClavienDindo::I;
        assert!(!unanswered_items(&note).contains(&"Clavien–Dindo grade".to_owned()));
    }

    #[test]
    fn only_eight_names_are_listed() {
        let items: Vec<String> = (1..=9).map(|n| n.to_string()).collect();
        assert_eq!(list_items(&items[..8]), "1, 2, 3, 4, 5, 6, 7, 8");
        assert_eq!(list_items(&items), "1, 2, 3, 4, 5, 6, 7, 8 and 1 more");
    }
}
