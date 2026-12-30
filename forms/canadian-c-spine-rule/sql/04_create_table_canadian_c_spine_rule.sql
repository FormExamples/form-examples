-- Main Canadian C-Spine Rule record.

CREATE TABLE canadian_c_spine_rule.canadian_c_spine_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES canadian_c_spine_rule.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES canadian_c_spine_rule.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'major-trauma-centre', 'urgent-treatment-centre', 'prehospital', '')),
    age_65_or_older VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_65_or_older IN ('yes', 'no', '')),
    dangerous_mechanism VARCHAR(5) NOT NULL DEFAULT '' CHECK (dangerous_mechanism IN ('yes', 'no', '')),
    paraesthesias_in_extremities VARCHAR(5) NOT NULL DEFAULT '' CHECK (paraesthesias_in_extremities IN ('yes', 'no', '')),
    simple_rear_end_mvc VARCHAR(5) NOT NULL DEFAULT '' CHECK (simple_rear_end_mvc IN ('yes', 'no', '')),
    sitting_position_in_ed VARCHAR(5) NOT NULL DEFAULT '' CHECK (sitting_position_in_ed IN ('yes', 'no', '')),
    ambulatory_at_any_time VARCHAR(5) NOT NULL DEFAULT '' CHECK (ambulatory_at_any_time IN ('yes', 'no', '')),
    delayed_onset_neck_pain VARCHAR(5) NOT NULL DEFAULT '' CHECK (delayed_onset_neck_pain IN ('yes', 'no', '')),
    absence_midline_tenderness VARCHAR(5) NOT NULL DEFAULT '' CHECK (absence_midline_tenderness IN ('yes', 'no', '')),
    can_rotate_45_degrees VARCHAR(5) NOT NULL DEFAULT '' CHECK (can_rotate_45_degrees IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_canadian_c_spine_rule_patient_id ON canadian_c_spine_rule.canadian_c_spine_rule (patient_id);
CREATE INDEX idx_canadian_c_spine_rule_clinician_id ON canadian_c_spine_rule.canadian_c_spine_rule (clinician_id);

CREATE TRIGGER trg_canadian_c_spine_rule_updated_at
    BEFORE UPDATE ON canadian_c_spine_rule.canadian_c_spine_rule
    FOR EACH ROW
    EXECUTE FUNCTION canadian_c_spine_rule.set_updated_at();

COMMENT ON TABLE canadian_c_spine_rule.canadian_c_spine_rule IS 'Canadian C-Spine Rule cervical-spine clearance decision record.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.age_65_or_older IS 'High-risk: age >= 65.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.dangerous_mechanism IS 'High-risk: dangerous mechanism.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.paraesthesias_in_extremities IS 'High-risk: extremity paraesthesias.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.simple_rear_end_mvc IS 'Low-risk: simple rear-end MVC.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.sitting_position_in_ed IS 'Low-risk: sitting in ED.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.ambulatory_at_any_time IS 'Low-risk: ambulatory at any time.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.delayed_onset_neck_pain IS 'Low-risk: delayed onset neck pain.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.absence_midline_tenderness IS 'Low-risk: absence of midline tenderness.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.can_rotate_45_degrees IS 'Able to actively rotate neck 45 degrees left and right.';
COMMENT ON COLUMN canadian_c_spine_rule.canadian_c_spine_rule.clinical_notes IS 'Clinical notes.';
