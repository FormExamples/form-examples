//! Integration-level tests for the composite grading engine, through its public
//! re-exports.

mod personas_test;

use medical_operation_note::engine::{
    self, BloodLossBand, ClavienDindo, CompositeRisk, FlagPriority, OperationGrade, OperationNote,
};

/// Every scored question answered, and nothing that raises the risk.
fn routine() -> OperationNote {
    let mut n = OperationNote::default();
    n.operation.hospital = "St Example's".into();
    n.team.lead_surgeon_name = "Ms Example".into();
    n.diagnoses.procedure_performed = "Laparoscopic cholecystectomy".into();
    n.summary.final_attestation = "yes".into();
    n.anaesthesia.anaesthetic_event = "none".into();
    let s = &mut n.safety;
    s.swab_count_agreed = "yes".into();
    s.needle_count_agreed = "yes".into();
    s.instrument_count_agreed = "yes".into();
    s.estimated_blood_loss_ml = Some(75);
    s.transfusion_prbc_units = Some(0);
    s.massive_haemorrhage_protocol_activated = "no".into();
    s.intra_op_complication = "no".into();
    s.clavien_dindo_grade = ClavienDindo::Zero;
    s.never_event_flagged = "no".into();
    s.retained_item_suspected = "no".into();
    s.conversion_to_open = "no".into();
    s.intra_op_arrest = "no".into();
    n.post_op.pre_op_planned_destination = "ward".into();
    n.post_op.recovery_destination = "ward".into();
    n.summary.asa_physical_status = Some(2);
    n
}

fn has_flag(g: &OperationGrade, id: &str) -> bool {
    g.additional_flags.iter().any(|f| f.flag_id == id)
}

#[test]
fn routine_case_produces_no_flags_no_rules() {
    let g = engine::grade(&routine());
    assert_eq!(g.composite_risk, CompositeRisk::Routine);
    assert_eq!(g.blood_loss_band, BloodLossBand::Minimal);
    assert!(!g.provisional);
    assert_eq!(g.fired_rules.len(), 0);
    assert_eq!(g.additional_flags.len(), 0);
}

#[test]
fn one_unanswered_scored_question_withholds_routine() {
    let mut n = routine();
    n.safety.needle_count_agreed = String::new();
    let g = engine::grade(&n);
    assert_eq!(g.composite_risk, CompositeRisk::Incomplete);
    assert_eq!(g.missing_items, ["needle count agreed"]);
    assert_eq!(g.counts_agreed, "");
    assert!(has_flag(&g, "F-INCOMPLETE"));
}

#[test]
fn a_raised_band_is_shown_at_once_as_provisional() {
    let mut n = routine();
    n.safety.estimated_blood_loss_ml = Some(900);
    n.summary.asa_physical_status = None;
    let g = engine::grade(&n);
    assert_eq!(g.composite_risk, CompositeRisk::Complicated);
    assert!(g.provisional);
}

#[test]
fn major_haemorrhage_drives_high_risk_and_flag() {
    let mut n = routine();
    n.safety.estimated_blood_loss_ml = Some(2200);
    let g = engine::grade(&n);
    assert_eq!(g.composite_risk, CompositeRisk::HighRisk);
    assert!(has_flag(&g, "F-MASSIVE-HAEMORRHAGE"));
}

#[test]
fn never_event_drives_critical() {
    let mut n = routine();
    n.safety.never_event_flagged = "yes".into();
    n.safety.never_event_type = "wrong-side".into();
    let g = engine::grade(&n);
    assert_eq!(g.composite_risk, CompositeRisk::Critical);
    assert!(g
        .additional_flags
        .iter()
        .any(|f| f.flag_id == "F-NEVER-EVENT" && f.priority == FlagPriority::High));
}

#[test]
fn worst_band_wins_even_with_lower_co_findings() {
    let mut n = routine();
    n.safety.estimated_blood_loss_ml = Some(900); // Complicated
    n.safety.clavien_dindo_grade = ClavienDindo::IIIa; // High-risk
    n.safety.retained_item_suspected = "yes".into(); // Critical
    let g = engine::grade(&n);
    assert_eq!(g.composite_risk, CompositeRisk::Critical);
}

#[test]
fn a_count_not_agreed_is_critical_and_flagged() {
    let mut n = routine();
    n.safety.instrument_count_agreed = "no".into();
    let g = engine::grade(&n);
    assert_eq!(g.counts_agreed, "no");
    assert_eq!(g.composite_risk, CompositeRisk::Critical);
    assert!(has_flag(&g, "F-INCORRECT-COUNT"));
}

#[test]
fn an_override_replaces_the_shown_band_and_keeps_the_computed_one() {
    let mut n = routine();
    n.summary.surgeon_override_grade = CompositeRisk::HighRisk;
    n.summary.surgeon_override_reason = "Difficult dissection".into();
    let g = engine::grade(&n);
    assert_eq!(g.composite_risk, CompositeRisk::HighRisk);
    assert_eq!(g.computed_composite_risk, CompositeRisk::Routine);
    assert_eq!(g.surgeon_override, Some(CompositeRisk::HighRisk));
}
