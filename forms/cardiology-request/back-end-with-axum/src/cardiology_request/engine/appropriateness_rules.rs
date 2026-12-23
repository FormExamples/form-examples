//! Axis A — referral appropriateness.
//!
//! Matches `front-end-with-svelte/src/lib/engine/appropriateness-rules.ts`.
//! Rule IDs are stable and identical across every front-end and the back-end.

use super::types::{CardiologyRequest, FiredRule};

/// The result of grading axis A.
pub struct Appropriateness {
    /// The appropriateness band; empty until the reason and the service are chosen.
    pub appropriateness_band: String,
    /// The audit-trail rules that fired.
    pub fired_rules: Vec<FiredRule>,
}

impl Appropriateness {
    /// A band with the one rule that gave it.
    fn new(band: &str, rule_id: &str, category: &str, description: &str) -> Self {
        Self {
            appropriateness_band: band.to_string(),
            fired_rules: vec![FiredRule::new(
                rule_id,
                "appropriateness",
                category,
                description,
            )],
        }
    }
}

/// The services each reason belongs to, and the services that can also see it.
/// `None` for a reason that is not in the map.
fn reason_services(reason: &str) -> Option<(&'static [&'static str], &'static [&'static str])> {
    match reason {
        "chest-pain" => Some((
            &["rapid-access-chest-pain"],
            &["general-cardiology", "pre-operative-cardiac"],
        )),
        "breathlessness" => Some((&["heart-failure"], &["general-cardiology", "valve-clinic"])),
        "palpitations" | "arrhythmia" => Some((&["arrhythmia-ep"], &["general-cardiology"])),
        "syncope" => Some((&["general-cardiology", "arrhythmia-ep"], &["heart-failure"])),
        "heart-failure-symptoms" => Some((&["heart-failure"], &["general-cardiology"])),
        "murmur-or-valve" => Some((&["valve-clinic"], &["general-cardiology"])),
        "abnormal-ecg" => Some((&["general-cardiology"], &["arrhythmia-ep"])),
        "hypertension" => Some((&["general-cardiology"], &[])),
        "pre-operative-assessment" => Some((&["pre-operative-cardiac"], &["general-cardiology"])),
        _ => None,
    }
}

/// Grade axis A — does the requested service suit the reason? The band is empty
/// until both are chosen.
#[must_use]
pub fn grade_appropriateness(r: &CardiologyRequest) -> Appropriateness {
    let reason = r.referral_reason.as_str();
    let service = r.requested_service.as_str();

    if reason.is_empty() || service.is_empty() {
        return Appropriateness::new(
            "",
            "R-APPROP-UNSPECIFIED",
            if reason.is_empty() {
                "unspecified"
            } else {
                reason
            },
            "Referral reason or requested service not yet chosen; appropriateness not graded.",
        );
    }

    // "other", the one reason outside the map: a person decides.
    let Some((ideal, plausible)) = reason_services(reason) else {
        return Appropriateness::new(
            "may-be-appropriate",
            "R-APPROP-OTHER",
            "other",
            "Referral reason recorded as \"other\"; appropriateness requires clinician vetting.",
        );
    };
    let key = reason.to_uppercase();

    if ideal.contains(&service) {
        return Appropriateness::new(
            "usually-appropriate",
            &format!("R-APPROP-{key}-IDEAL"),
            reason,
            &format!("Requested {service} is the recommended service for \"{reason}\"."),
        );
    }
    if plausible.contains(&service) {
        return Appropriateness::new(
            "may-be-appropriate",
            &format!("R-APPROP-{key}-PLAUSIBLE"),
            reason,
            &format!(
                "Requested {service} may be appropriate for \"{reason}\" but is not the first-line service."
            ),
        );
    }
    // The reason and service map says nothing about these two, so a person decides.
    if matches!(service, "other" | "inherited-cardiac-conditions") {
        return Appropriateness::new(
            "may-be-appropriate",
            "R-APPROP-SERVICE-UNMAPPED",
            reason,
            &format!(
                "Requested {service} is not in the reason and service map; requires clinician vetting."
            ),
        );
    }
    Appropriateness::new(
        "usually-not-appropriate",
        &format!("R-APPROP-{key}-MISMATCH"),
        reason,
        &format!(
            "Requested {service} is not usually appropriate for \"{reason}\"; query or redirect the referrer."
        ),
    )
}
