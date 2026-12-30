//! Structured-findings predicates and display helpers used by the grader.

use super::types::CardiologyResponse;

// ──────────────────────────────────────────────
// Structured-findings predicates
// ──────────────────────────────────────────────

/// A critical result auto-escalates Axis D to critical-alert and raises the
/// critical-finding flag. The clinician sets `criticalResult` explicitly when a
/// critical or unexpected significant cardiac result is present (e.g. critical
/// arrhythmia, severe symptomatic aortic stenosis, acute coronary syndrome).
#[must_use]
pub fn has_critical_finding(r: &CardiologyResponse) -> bool {
    r.critical_result
}

/// Whether any structured cardiac finding is present, including an LVEF below 50 %.
#[must_use]
pub fn has_any_cardiac_finding(r: &CardiologyResponse) -> bool {
    r.ischaemia_or_cad
        || r.significant_arrhythmia
        || r.reduced_ejection_fraction
        || r.significant_valve_disease
        || r.structural_abnormality
        || r.uncontrolled_hypertension
        || valid_lvef(r).is_some_and(|ef| ef < 50.0)
}

/// The LVEF, if one is recorded and is a percentage from 0 to 100.
#[must_use]
pub fn valid_lvef(r: &CardiologyResponse) -> Option<f64> {
    r.lv_ejection_fraction_percent
        .filter(|ef| (0.0..=100.0).contains(ef))
}

/// Whether the diagnosis category is a cardiac one.
#[must_use]
pub fn has_cardiac_diagnosis(r: &CardiologyResponse) -> bool {
    matches!(
        r.primary_diagnosis_category.as_str(),
        "coronary-artery-disease"
            | "heart-failure"
            | "arrhythmia"
            | "valve-disease"
            | "hypertension"
            | "cardiomyopathy"
    )
}

/// Reduced ejection fraction is present if the flag is set or LVEF < 40 %.
#[must_use]
pub fn has_reduced_ejection_fraction(r: &CardiologyResponse) -> bool {
    r.reduced_ejection_fraction || valid_lvef(r).is_some_and(|ef| ef < 40.0)
}

/// Whether the diagnosis category is one of the listed values.
#[must_use]
pub fn has_recognized_diagnosis(r: &CardiologyResponse) -> bool {
    has_cardiac_diagnosis(r)
        || matches!(
            r.primary_diagnosis_category.as_str(),
            "non-cardiac" | "no-abnormality" | "other"
        )
}

/// Labels of the advice still to be recorded. Missing advice blocks a routine
/// discharge, whatever the classification.
#[must_use]
pub fn missing_advice(r: &CardiologyResponse) -> Vec<&'static str> {
    let mut missing = Vec::new();
    if r.management_plan.trim().is_empty() {
        missing.push("management plan");
    }
    if r.recommended_follow_up.trim().is_empty() {
        missing.push("recommended follow-up");
    }
    missing
}

/// Labels of the items still to be recorded before the response can support no
/// abnormality (spec section 3). The management plan and the recommended follow-up
/// are advice, not evidence, so they are in [`missing_advice`] instead.
#[must_use]
pub fn missing_for_conclusion(r: &CardiologyResponse) -> Vec<&'static str> {
    let mut missing = Vec::new();
    if r.clinical_summary.trim().is_empty() {
        missing.push("clinical summary");
    }
    if r.examination_findings.trim().is_empty() {
        missing.push("examination findings");
    }
    if !has_recognized_diagnosis(r) && r.diagnosis_narrative.trim().is_empty() {
        missing.push("diagnosis");
    }
    // A cardiac diagnosis alone says that something is wrong, but not how severe it is.
    if has_cardiac_diagnosis(r) && !has_any_cardiac_finding(r) && !has_critical_finding(r) {
        missing.push("structured finding behind the cardiac diagnosis");
    }
    if !r.primary_diagnosis_category.trim().is_empty() && !has_recognized_diagnosis(r) {
        missing.push("valid diagnosis category");
    }
    if r.lv_ejection_fraction_percent.is_some() && valid_lvef(r).is_none() {
        missing.push("valid LVEF (0–100%)");
    }
    missing
}

// ──────────────────────────────────────────────
// Display labels
// ──────────────────────────────────────────────

/// Axis A response-classification display label.
#[must_use]
pub fn response_classification_label(value: &str) -> String {
    match value {
        "no-abnormality" => "No abnormality",
        "cardiac-condition" => "Cardiac condition",
        "critical" => "Critical",
        "inconclusive" => "Inconclusive",
        _ => "Incomplete",
    }
    .to_string()
}

/// Axis B severity display label.
#[must_use]
pub fn severity_label(value: &str) -> String {
    match value {
        "none" => "None",
        "minor" => "Minor",
        "moderate" => "Moderate",
        "major" => "Major",
        _ => "Incomplete",
    }
    .to_string()
}

/// Axis D follow-up-urgency display label.
#[must_use]
pub fn follow_up_urgency_label(value: &str) -> String {
    match value {
        "routine" => "Routine",
        "recommended" => "Recommended",
        "urgent" => "Urgent",
        "critical-alert" => "Critical alert",
        _ => "Incomplete",
    }
    .to_string()
}

/// Human-readable consultation-type label.
#[must_use]
pub fn consultation_type_label(value: &str) -> String {
    match value {
        "clinic-review" => "Clinic review",
        "advice-and-guidance" => "Advice and guidance",
        "telephone" => "Telephone",
        "inpatient-review" => "Inpatient review",
        "virtual" => "Virtual",
        _ => "Unspecified",
    }
    .to_string()
}

/// Human-readable response-status label.
#[must_use]
pub fn response_status_label(value: &str) -> String {
    match value {
        "preliminary" => "Preliminary",
        "final" => "Final",
        "amended" => "Amended",
        "cancelled" => "Cancelled",
        _ => "Unspecified",
    }
    .to_string()
}

/// Human-readable primary-diagnosis-category label.
#[must_use]
pub fn primary_diagnosis_category_label(value: &str) -> String {
    match value {
        "coronary-artery-disease" => "Coronary artery disease",
        "heart-failure" => "Heart failure",
        "arrhythmia" => "Arrhythmia",
        "valve-disease" => "Valve disease",
        "hypertension" => "Hypertension",
        "cardiomyopathy" => "Cardiomyopathy",
        "non-cardiac" => "Non-cardiac",
        "no-abnormality" => "No abnormality",
        "other" => "Other",
        _ => "Unspecified",
    }
    .to_string()
}

/// Overall-recommendation display label.
#[must_use]
pub fn recommendation_label(value: &str) -> String {
    match value {
        "no-action" => "No action",
        "routine-follow-up" => "Routine follow-up",
        "further-investigation" => "Further investigation",
        "specialist-management" => "Specialist management",
        "urgent-review" => "Urgent review",
        _ => "Incomplete",
    }
    .to_string()
}
