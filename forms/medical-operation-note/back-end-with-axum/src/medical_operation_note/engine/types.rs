//! Shared types for the medical-operation-note scoring engine.
//!
//! [`OperationNote`] and [`OperationGrade`] mirror `emptyOperationNote` and the
//! result of `calculateOperationGrade` in the front ends, section by section and
//! in `camelCase`, so one JSON document means the same on both sides. An
//! unanswered text or choice is an empty string and an unanswered number, date
//! or time is `null`.

use serde::{Deserialize, Serialize};

/// Composite operative risk, least severe first.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum CompositeRisk {
    /// Not graded: nothing raises the risk, but scored questions are unanswered.
    #[default]
    #[serde(rename = "")]
    Incomplete,
    /// Routine.
    Routine,
    /// Complicated.
    Complicated,
    /// High risk.
    HighRisk,
    /// Critical.
    Critical,
}

/// Clavien–Dindo grade of a complication.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
pub enum ClavienDindo {
    /// No grade recorded.
    #[default]
    #[serde(rename = "")]
    NotRecorded,
    /// No complication.
    #[serde(rename = "0")]
    Zero,
    /// Grade I.
    I,
    /// Grade II.
    II,
    /// Grade `IIIa`.
    IIIa,
    /// Grade `IIIb`.
    IIIb,
    /// Grade `IVa`.
    IVa,
    /// Grade `IVb`.
    IVb,
    /// Grade V.
    V,
}

/// Estimated-blood-loss band.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum BloodLossBand {
    /// No volume recorded.
    #[default]
    #[serde(rename = "")]
    NotRecorded,
    /// Up to 100 mL.
    Minimal,
    /// 101 to 500 mL.
    Mild,
    /// 501 to 1500 mL.
    Moderate,
    /// 1501 to 3000 mL.
    Severe,
    /// Over 3000 mL.
    Massive,
}

impl BloodLossBand {
    /// The wire spelling, identical to the `serde` representation.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::NotRecorded => "",
            Self::Minimal => "minimal",
            Self::Mild => "mild",
            Self::Moderate => "moderate",
            Self::Severe => "severe",
            Self::Massive => "massive",
        }
    }
}

/// Flag priority.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum FlagPriority {
    /// High.
    High,
    /// Medium.
    Medium,
    /// Low.
    Low,
}

/// A rule that fired during grading.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FiredRule {
    /// Rule ID.
    pub rule_id: String,
    /// Instrument.
    pub instrument: String,
    /// Grade within the instrument.
    pub grade: String,
    /// Composite band the rule contributes.
    pub band: CompositeRisk,
    /// Category.
    pub category: String,
    /// Description.
    pub description: String,
}

/// Safety flag produced independently of the composite grade.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AdditionalFlag {
    /// Flag ID.
    pub flag_id: String,
    /// Category.
    pub category: String,
    /// Priority.
    pub priority: FlagPriority,
    /// Description.
    pub description: String,
    /// Suggested action.
    pub suggested_action: String,
}

/// Operation identification.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OperationDetails {
    /// Hospital.
    pub hospital: String,
    /// Theatre number.
    pub theatre_number: String,
    /// List type.
    pub list_type: String,
    /// Case start time.
    pub case_start_time: Option<String>,
    /// Anaesthesia start time.
    pub anaesthesia_start_time: Option<String>,
    /// Knife to skin time.
    pub knife_to_skin_time: Option<String>,
    /// End of surgery time.
    pub end_of_surgery_time: Option<String>,
    /// Case end time.
    pub case_end_time: Option<String>,
    /// Operation date.
    pub operation_date: Option<String>,
}

/// Patient identification.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PatientDetails {
    /// NHS number.
    pub nhs_number: String,
    /// MRN.
    pub mrn: String,
    /// Given name.
    pub given_name: String,
    /// Family name.
    pub family_name: String,
    /// Date of birth.
    pub date_of_birth: Option<String>,
    /// Sex.
    pub sex: String,
    /// Weight (kg).
    pub weight_kg: Option<f64>,
    /// Height (cm).
    pub height_cm: Option<f64>,
    /// Allergies summary.
    pub allergies_summary: String,
    /// Consent status.
    pub consent_status: String,
    /// Side marked.
    pub side_marked: String,
    /// WHO sign in completed.
    pub who_sign_in_completed: String,
}

/// Surgical team.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SurgicalTeam {
    /// Lead surgeon name.
    pub lead_surgeon_name: String,
    /// Lead surgeon GMC.
    pub lead_surgeon_gmc: String,
    /// First assistant.
    pub first_assistant: String,
    /// Second assistant.
    pub second_assistant: String,
    /// Anaesthetist name.
    pub anaesthetist_name: String,
    /// Anaesthetist GMC.
    pub anaesthetist_gmc: String,
    /// ODP.
    pub odp: String,
    /// Scrub nurse.
    pub scrub_nurse: String,
    /// Circulating nurse.
    pub circulating_nurse: String,
    /// Students present.
    pub students_present: String,
}

/// Diagnoses and procedures.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Diagnoses {
    /// Pre operative diagnosis.
    pub pre_operative_diagnosis: String,
    /// Post operative diagnosis.
    pub post_operative_diagnosis: String,
    /// Planned procedure.
    pub planned_procedure: String,
    /// Procedure performed.
    pub procedure_performed: String,
    /// OPCS-4 codes.
    pub opcs4_codes: String,
    /// Urgency.
    pub urgency: String,
    /// Laterality.
    pub laterality: String,
    /// Indication.
    pub indication: String,
}

/// Anaesthesia.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Anaesthesia {
    /// Anaesthesia type.
    #[serde(rename = "type")]
    pub anaesthesia_type: String,
    /// Airway.
    pub airway: String,
    /// Induction agent.
    pub induction_agent: String,
    /// Maintenance agent.
    pub maintenance_agent: String,
    /// Neuromuscular blockade.
    pub neuromuscular_blockade: String,
    /// Regional block details.
    pub regional_block_details: String,
    /// Lines and monitoring.
    pub lines_and_monitoring: String,
    /// Crystalloid (mL).
    pub crystalloid_ml: Option<i32>,
    /// Colloid (mL).
    pub colloid_ml: Option<i32>,
    /// Blood (mL).
    pub blood_ml: Option<i32>,
    /// Anaesthetic event.
    pub anaesthetic_event: String,
}

/// Position, skin preparation and surgical approach.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Approach {
    /// Patient position.
    pub patient_position: String,
    /// Pressure area protection.
    pub pressure_area_protection: String,
    /// Prep solution.
    pub prep_solution: String,
    /// Drapes.
    pub drapes: String,
    /// Surgical approach.
    pub surgical_approach: String,
    /// Incision type.
    pub incision_type: String,
    /// Incision length (cm).
    pub incision_length_cm: Option<f64>,
    /// Table tilt.
    pub table_tilt: String,
    /// Tourniquet used.
    pub tourniquet_used: String,
    /// Tourniquet site.
    pub tourniquet_site: String,
    /// Tourniquet pressure (`mmHg`).
    #[serde(rename = "tourniquetPressureMmHg")]
    pub tourniquet_pressure_mmhg: Option<i32>,
    /// Tourniquet time on.
    pub tourniquet_time_on: Option<String>,
    /// Tourniquet time off.
    pub tourniquet_time_off: Option<String>,
}

/// Operative findings and technique.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Findings {
    /// Technique steps.
    pub technique_steps: String,
    /// Pathology found.
    pub pathology_found: String,
    /// Anatomical anomalies.
    pub anatomical_anomalies: String,
    /// Photographs taken.
    pub photographs_taken: String,
    /// Frozen section requested.
    pub frozen_section_requested: String,
}

/// Materials, implants and prostheses.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Materials {
    /// Sutures used.
    pub sutures_used: String,
    /// Staples used.
    pub staples_used: String,
    /// Clips used.
    pub clips_used: String,
    /// Mesh used.
    pub mesh_used: String,
    /// Screws used.
    pub screws_used: String,
    /// Plates used.
    pub plates_used: String,
    /// Prosthetic joint.
    pub prosthetic_joint: String,
    /// Vascular graft.
    pub vascular_graft: String,
    /// Implant lot.
    pub implant_lot: String,
    /// Implant serial.
    pub implant_serial: String,
    /// Implant batch.
    pub implant_batch: String,
    /// Implant expiry.
    pub implant_expiry: Option<String>,
    /// Manufacturer.
    pub manufacturer: String,
    /// Registry submitted.
    pub registry_submitted: String,
}

/// Drains, packs and specimens.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Drains {
    /// Drains placed.
    pub drains_placed: String,
    /// Drain site.
    pub drain_site: String,
    /// Drain output target (mL).
    pub drain_output_target_ml: Option<i32>,
    /// Drain removal plan.
    pub drain_removal_plan: String,
    /// Packs left in situ.
    pub packs_left_in_situ: String,
    /// Pack count.
    pub pack_count: Option<i32>,
    /// Pack removal by date.
    pub pack_removal_by_date: Option<String>,
    /// Urinary catheter.
    pub urinary_catheter: String,
    /// NG tube.
    pub ng_tube: String,
    /// Specimens sent.
    pub specimens_sent: String,
    /// Specimen label.
    pub specimen_label: String,
    /// Specimen container.
    pub specimen_container: String,
    /// Specimen fixative.
    pub specimen_fixative: String,
    /// Specimen destination.
    pub specimen_destination: String,
    /// Specimen urgency.
    pub specimen_urgency: String,
}

/// Counts, blood loss and complications.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Safety {
    /// Swab count first.
    pub swab_count_first: Option<i32>,
    /// Swab count final.
    pub swab_count_final: Option<i32>,
    /// Swab count agreed.
    pub swab_count_agreed: String,
    /// Needle count first.
    pub needle_count_first: Option<i32>,
    /// Needle count final.
    pub needle_count_final: Option<i32>,
    /// Needle count agreed.
    pub needle_count_agreed: String,
    /// Instrument count first.
    pub instrument_count_first: Option<i32>,
    /// Instrument count final.
    pub instrument_count_final: Option<i32>,
    /// Instrument count agreed.
    pub instrument_count_agreed: String,
    /// Count discrepancy resolution.
    pub count_discrepancy_resolution: String,
    /// Estimated blood loss (mL).
    pub estimated_blood_loss_ml: Option<i32>,
    /// Transfusion red cell units.
    pub transfusion_prbc_units: Option<i32>,
    /// Transfusion FFP units.
    pub transfusion_ffp_units: Option<i32>,
    /// Transfusion platelets units.
    pub transfusion_platelets_units: Option<i32>,
    /// Transfusion cryo units.
    pub transfusion_cryo_units: Option<i32>,
    /// Massive haemorrhage protocol activated.
    pub massive_haemorrhage_protocol_activated: String,
    /// Intra op complication.
    pub intra_op_complication: String,
    /// Complication description.
    pub complication_description: String,
    /// Clavien–Dindo grade.
    pub clavien_dindo_grade: ClavienDindo,
    /// Never event flagged.
    pub never_event_flagged: String,
    /// Never event type.
    pub never_event_type: String,
    /// Retained item suspected.
    pub retained_item_suspected: String,
    /// Conversion to open.
    pub conversion_to_open: String,
    /// Intra op arrest.
    pub intra_op_arrest: String,
    /// Equipment problem.
    pub equipment_problem: String,
    /// Sterility breach.
    pub sterility_breach: String,
}

/// Post-operative plan.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PostOperativePlan {
    /// Recovery destination.
    pub recovery_destination: String,
    /// Pre op planned destination.
    pub pre_op_planned_destination: String,
    /// Monitoring frequency.
    pub monitoring_frequency: String,
    /// IV fluids plan.
    pub iv_fluids_plan: String,
    /// Analgesia plan.
    pub analgesia_plan: String,
    /// Antibiotics plan.
    pub antibiotics_plan: String,
    /// VTE prophylaxis plan.
    pub vte_prophylaxis_plan: String,
    /// Diet plan.
    pub diet_plan: String,
    /// Mobilisation plan.
    pub mobilisation_plan: String,
    /// Wound care plan.
    pub wound_care_plan: String,
    /// Drain removal plan.
    pub drain_removal_plan: String,
    /// Follow up plan.
    pub follow_up_plan: String,
    /// Special instructions.
    pub special_instructions: String,
    /// WHO sign out completed.
    pub who_sign_out_completed: String,
    /// Debrief completed.
    pub debrief_completed: String,
}

/// Physical status, override and sign-off.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Summary {
    /// ASA physical status.
    pub asa_physical_status: Option<u8>,
    /// Surgeon override grade.
    pub surgeon_override_grade: CompositeRisk,
    /// Surgeon override reason.
    pub surgeon_override_reason: String,
    /// Final attestation.
    pub final_attestation: String,
    /// Electronic signature.
    pub electronic_signature: String,
    /// Dictation timestamp.
    pub dictation_timestamp: Option<String>,
}

/// One operation note, as the wizard records it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OperationNote {
    /// Operation identification.
    pub operation: OperationDetails,
    /// Patient identification.
    pub patient: PatientDetails,
    /// Surgical team.
    pub team: SurgicalTeam,
    /// Diagnoses and procedures.
    pub diagnoses: Diagnoses,
    /// Anaesthesia.
    pub anaesthesia: Anaesthesia,
    /// Position, skin preparation and surgical approach.
    pub approach: Approach,
    /// Operative findings and technique.
    pub findings: Findings,
    /// Materials, implants and prostheses.
    pub materials: Materials,
    /// Drains, packs and specimens.
    pub drains: Drains,
    /// Counts, blood loss and complications.
    pub safety: Safety,
    /// Post-operative plan.
    pub post_op: PostOperativePlan,
    /// Physical status, override and sign-off.
    pub summary: Summary,
}

/// Aggregated grading output. One per operation note.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationGrade {
    /// Composite risk shown: the surgeon's override, or else the computed one.
    pub composite_risk: CompositeRisk,
    /// Composite risk computed from the rules, kept when overridden.
    pub computed_composite_risk: CompositeRisk,
    /// The computed risk is only the least it can be: questions are unanswered.
    pub provisional: bool,
    /// Scored questions that are unanswered.
    pub missing_items: Vec<String>,
    /// The surgeon's override, if any.
    pub surgeon_override: Option<CompositeRisk>,
    /// Reason given for the override.
    pub surgeon_override_reason: String,
    /// Clavien–Dindo grade recorded.
    pub clavien_dindo_grade: ClavienDindo,
    /// ASA physical status.
    pub asa_physical_status: Option<u8>,
    /// Blood loss band.
    pub blood_loss_band: BloodLossBand,
    /// Estimated blood loss (mL).
    pub estimated_blood_loss_ml: Option<i32>,
    /// `yes` when all three counts are agreed, `no` when any is not, else empty.
    pub counts_agreed: String,
    /// Fired rules.
    pub fired_rules: Vec<FiredRule>,
    /// Additional flags.
    pub additional_flags: Vec<AdditionalFlag>,
}
