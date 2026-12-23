//! Composite operative-risk grader.

use super::{
    anaesthetic_event_rules, blood_loss_rules, clavien_dindo_rules, completeness, context_rules,
    count_rules, flagged_issues, never_event_rules,
    types::{CompositeRisk, OperationGrade, OperationNote},
};

/// Composite operative risk: the worst band of any rule that fires. "Routine" is
/// only given once every scored question is answered; a worse band is shown at
/// once. A surgeon's override replaces the shown band and the computed one is kept.
#[must_use]
pub fn grade(note: &OperationNote) -> OperationGrade {
    let fired_rules = [
        clavien_dindo_rules::apply(note),
        blood_loss_rules::apply(note),
        count_rules::apply(note),
        never_event_rules::apply(note),
        anaesthetic_event_rules::apply(note),
        context_rules::apply(note),
    ]
    .concat();
    let worst = fired_rules
        .iter()
        .map(|r| r.band)
        .fold(CompositeRisk::Routine, CompositeRisk::max);
    let missing_items = completeness::unanswered_items(note);
    let incomplete = !missing_items.is_empty();
    let computed_composite_risk = if incomplete && worst == CompositeRisk::Routine {
        CompositeRisk::Incomplete
    } else {
        worst
    };
    let surgeon_override = match note.summary.surgeon_override_grade {
        CompositeRisk::Incomplete => None,
        grade => Some(grade),
    };

    OperationGrade {
        composite_risk: surgeon_override.unwrap_or(computed_composite_risk),
        computed_composite_risk,
        // "Critical" cannot get worse, so it is never provisional.
        provisional: incomplete
            && matches!(worst, CompositeRisk::Complicated | CompositeRisk::HighRisk),
        missing_items,
        surgeon_override,
        surgeon_override_reason: note.summary.surgeon_override_reason.clone(),
        clavien_dindo_grade: note.safety.clavien_dindo_grade,
        asa_physical_status: note.summary.asa_physical_status,
        blood_loss_band: blood_loss_rules::classify_blood_loss(note.safety.estimated_blood_loss_ml),
        estimated_blood_loss_ml: note.safety.estimated_blood_loss_ml,
        counts_agreed: count_rules::counts_agreed(note).into(),
        fired_rules,
        additional_flags: flagged_issues::detect(note),
    }
}
