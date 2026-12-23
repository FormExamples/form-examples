//! Safety flags, independent of the composite band.

use super::{
    anaesthetic_event_rules::anaesthetic_event,
    blood_loss_rules::is_massive_transfusion,
    completeness::{list_items, unanswered_items},
    context_rules::is_unplanned_step_up,
    count_rules::counts_agreed,
    never_event_rules::{never_event_declared, never_event_name, never_event_type},
    types::{AdditionalFlag, CompositeRisk, FlagPriority, OperationNote},
};

/// Every safety flag the note raises, in the order the front ends list them.
#[must_use]
#[allow(clippy::too_many_lines)] // linear clinical rule list; splitting adds indirection, not clarity
pub fn detect(note: &OperationNote) -> Vec<AdditionalFlag> {
    let mut flags: Vec<AdditionalFlag> = Vec::new();
    let mut flag = |id: &str, category: &str, priority, description: String, action: &str| {
        flags.push(AdditionalFlag {
            flag_id: id.into(),
            category: category.into(),
            priority,
            description,
            suggested_action: action.into(),
        });
    };
    let safety = &note.safety;

    if counts_agreed(note) == "no" {
        flag(
            "F-INCORRECT-COUNT",
            "incorrect-count",
            FlagPriority::High,
            "Swab / needle / instrument count discrepancy at sign-out".into(),
            "Recount; perform intra-op imaging; do not close until resolved.",
        );
    }

    if safety.retained_item_suspected == "yes" {
        flag(
            "F-RETAINED-ITEM",
            "retained-foreign-body",
            FlagPriority::High,
            "Retained foreign object suspected".into(),
            "NHS England Never Event protocol; statutory notification within 48 h.",
        );
    }

    if never_event_declared(note) {
        flag(
            "F-NEVER-EVENT",
            "never-event",
            FlagPriority::High,
            format!(
                "Never-event candidate: {}",
                never_event_name(&never_event_type(note)).unwrap_or("type not specified")
            ),
            "StEIS reporting; Duty of Candour disclosure; root-cause analysis.",
        );
    }

    if is_unplanned_step_up(note) {
        let planned = match note.post_op.pre_op_planned_destination.as_str() {
            "" => "no recorded plan",
            planned => planned,
        };
        flag(
            "F-UNPLANNED-ICU",
            "unplanned-icu-admission",
            FlagPriority::High,
            format!(
                "Recovery destination escalated from {planned} to {}",
                note.post_op.recovery_destination
            ),
            "Critical-care handover; document indication for escalation.",
        );
    }

    if let Some(ml) = safety.estimated_blood_loss_ml.filter(|ml| *ml > 1500) {
        flag(
            "F-MASSIVE-HAEMORRHAGE",
            "massive-haemorrhage",
            FlagPriority::High,
            format!("Estimated blood loss {ml} mL"),
            "Activate massive haemorrhage protocol; transfusion lab liaison.",
        );
    }

    if is_massive_transfusion(note) {
        let units = safety
            .transfusion_prbc_units
            .map_or_else(|| "Unrecorded".to_owned(), |n| n.to_string());
        let protocol = if safety.massive_haemorrhage_protocol_activated == "yes" {
            "; MHP activated"
        } else {
            ""
        };
        flag(
            "F-MASSIVE-TRANSFUSION",
            "massive-transfusion",
            FlagPriority::High,
            format!("{units} units PRBC transfused{protocol}"),
            "Post-op coagulation panel; transfusion reaction surveillance.",
        );
    }

    if safety.conversion_to_open == "yes" {
        flag(
            "F-CONVERSION-TO-OPEN",
            "conversion-to-open",
            FlagPriority::Medium,
            "Planned minimally-invasive case converted to open".into(),
            "Document indication for conversion in operative findings.",
        );
    }

    if safety.intra_op_arrest == "yes" {
        flag(
            "F-INTRA-OP-ARREST",
            "intra-operative-arrest",
            FlagPriority::High,
            "Cardiac or respiratory arrest in theatre".into(),
            "NAP7 reporting; debrief; M&M presentation.",
        );
    }

    if let Some((name, band)) = anaesthetic_event(note) {
        if band > CompositeRisk::Complicated {
            flag(
                "F-ANAESTHETIC-INCIDENT",
                "anaesthetic-incident",
                FlagPriority::High,
                format!("Anaesthetic event: {name}"),
                "Anaesthetist debrief; consider NAP / Datix report.",
            );
        }
    }

    let materials = &note.materials;
    let implant_placed = materials.prosthetic_joint == "yes"
        || materials.mesh_used == "yes"
        || materials.vascular_graft == "yes"
        || !materials.implant_lot.trim().is_empty()
        || !materials.implant_serial.trim().is_empty();
    if implant_placed && materials.registry_submitted != "yes" {
        flag(
            "F-IMPLANT-REGISTRY-PENDING",
            "implant-registry-pending",
            FlagPriority::Medium,
            "Implant placed but registry submission not yet confirmed".into(),
            "Submit to NJR / Breast & Cosmetic Implant Registry within 24 h.",
        );
    }

    let drains = &note.drains;
    let specimen_unlabelled = [
        &drains.specimen_label,
        &drains.specimen_container,
        &drains.specimen_destination,
    ]
    .iter()
    .any(|field| field.trim().is_empty());
    if drains.specimens_sent == "yes" && specimen_unlabelled {
        flag(
            "F-SPECIMEN-LABELLING",
            "specimen-labelling-issue",
            FlagPriority::Medium,
            "Specimen sent without complete labelling or chain-of-custody".into(),
            "Re-label before specimen leaves theatre; document chain of custody.",
        );
    }

    if safety.equipment_problem == "yes" || safety.sterility_breach == "yes" {
        flag(
            "F-EQUIPMENT-PROBLEM",
            "equipment-problem",
            FlagPriority::Medium,
            "Equipment failure or sterility breach reported".into(),
            "Quarantine item; MHRA Yellow Card / Datix as appropriate.",
        );
    }

    let gaps: Vec<&str> = [
        ("hospital", &note.operation.hospital),
        ("lead surgeon", &note.team.lead_surgeon_name),
        ("procedure performed", &note.diagnoses.procedure_performed),
        ("final attestation", &note.summary.final_attestation),
    ]
    .into_iter()
    .filter(|(_, value)| value.trim().is_empty())
    .map(|(name, _)| name)
    .collect();
    if !gaps.is_empty() {
        flag(
            "F-DOCUMENTATION-GAP",
            "documentation-gap",
            FlagPriority::Low,
            format!("Required field missing at sign-off: {}", gaps.join(", ")),
            "Complete before electronic signature.",
        );
    }

    let missing = unanswered_items(note);
    if !missing.is_empty() {
        let questions = if missing.len() == 1 {
            "question"
        } else {
            "questions"
        };
        flag(
            "F-INCOMPLETE",
            "documentation-gap",
            FlagPriority::Medium,
            format!(
                "{} {questions} that can raise the risk not answered: {}",
                missing.len(),
                list_items(&missing)
            ),
            "Answer them before relying on the composite risk.",
        );
    }

    flags
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ids(note: &OperationNote) -> Vec<String> {
        detect(note).into_iter().map(|f| f.flag_id).collect()
    }

    #[test]
    fn a_minor_anaesthetic_event_is_not_an_incident() {
        let mut note = OperationNote::default();
        note.anaesthesia.anaesthetic_event = "hypotension".into();
        assert!(!ids(&note).contains(&"F-ANAESTHETIC-INCIDENT".to_owned()));
        note.anaesthesia.anaesthetic_event = "awareness".into();
        assert!(ids(&note).contains(&"F-ANAESTHETIC-INCIDENT".to_owned()));
    }

    #[test]
    fn haemorrhage_starts_above_1500_ml() {
        let mut note = OperationNote::default();
        note.safety.estimated_blood_loss_ml = Some(1500);
        assert!(!ids(&note).contains(&"F-MASSIVE-HAEMORRHAGE".to_owned()));
        note.safety.estimated_blood_loss_ml = Some(1501);
        assert!(ids(&note).contains(&"F-MASSIVE-HAEMORRHAGE".to_owned()));
    }

    #[test]
    fn an_implant_waits_for_its_registry() {
        let mut note = OperationNote::default();
        note.materials.implant_lot = "LOT1".into();
        assert!(ids(&note).contains(&"F-IMPLANT-REGISTRY-PENDING".to_owned()));
        note.materials.registry_submitted = "yes".into();
        assert!(!ids(&note).contains(&"F-IMPLANT-REGISTRY-PENDING".to_owned()));
    }
}
