//! Scoring engine for the medical-operation-note.
//!
//! A port of `front-end-with-html/js/`: the same rules, bands, flags and text.
//! `tests/engine/personas_test.rs` holds the two to the same results, so change
//! a rule here and in both front ends together.

pub mod anaesthetic_event_rules;
pub mod blood_loss_rules;
pub mod clavien_dindo_rules;
pub mod completeness;
pub mod composite_grader;
pub mod context_rules;
pub mod count_rules;
pub mod flagged_issues;
pub mod never_event_rules;
pub mod types;

pub use composite_grader::grade;
pub use types::{
    AdditionalFlag, BloodLossBand, ClavienDindo, CompositeRisk, FiredRule, FlagPriority,
    OperationGrade, OperationNote,
};
