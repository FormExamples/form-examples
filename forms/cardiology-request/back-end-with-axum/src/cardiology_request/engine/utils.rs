//! Predicates shared by the axes, and the unanswered screening questions.
//!
//! Matches `completeness.ts` and the predicates of `safety-rules.ts` in
//! `front-end-with-svelte/src/lib/engine/`.

use super::types::CardiologyRequest;

/// Whether the referral describes typical-angina chest pain.
#[must_use]
pub fn has_typical_angina(r: &CardiologyRequest) -> bool {
    r.symptom_chest_pain && r.chest_pain_character == "typical-angina"
}

/// NYHA class III or IV, whether or not the breathlessness box is ticked.
#[must_use]
pub fn is_advanced_nyha(r: &CardiologyRequest) -> bool {
    matches!(r.nyha_class.as_str(), "iii" | "iv")
}

/// Unanswered questions that could still raise the safety band. A tick box has no
/// "unanswered" state, so an unticked symptom or red flag counts as absent.
#[must_use]
pub fn missing_safety_items(r: &CardiologyRequest) -> Vec<String> {
    let mut items = Vec::new();
    if r.troponin_status.is_empty() {
        items.push("troponin status".to_string());
    }
    if r.bnp_status.is_empty() {
        items.push("BNP / NT-proBNP status".to_string());
    }
    if r.symptom_chest_pain && r.chest_pain_character.is_empty() {
        items.push("chest pain character".to_string());
    }
    if r.symptom_breathlessness && r.nyha_class.is_empty() {
        items.push("NYHA class".to_string());
    }
    items
}

/// Unanswered questions that could still raise the triage tier.
#[must_use]
pub fn missing_triage_items(r: &CardiologyRequest) -> Vec<String> {
    let mut items = missing_safety_items(r);
    if r.urgency.is_empty() {
        items.push("requested urgency".to_string());
    }
    items
}
