-- Main Canadian CT Head Rule record.

CREATE TABLE canadian_ct_head_rule.canadian_ct_head_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES canadian_ct_head_rule.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES canadian_ct_head_rule.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'major-trauma-centre', 'urgent-treatment-centre', 'acute-medical-unit', '')),
    gcs_under_15_at_2h VARCHAR(5) NOT NULL DEFAULT '' CHECK (gcs_under_15_at_2h IN ('yes', 'no', '')),
    open_or_depressed_skull_fracture VARCHAR(5) NOT NULL DEFAULT '' CHECK (open_or_depressed_skull_fracture IN ('yes', 'no', '')),
    basal_skull_fracture_sign VARCHAR(5) NOT NULL DEFAULT '' CHECK (basal_skull_fracture_sign IN ('yes', 'no', '')),
    vomiting_two_or_more VARCHAR(5) NOT NULL DEFAULT '' CHECK (vomiting_two_or_more IN ('yes', 'no', '')),
    age_65_or_older VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_65_or_older IN ('yes', 'no', '')),
    retrograde_amnesia_30_min VARCHAR(5) NOT NULL DEFAULT '' CHECK (retrograde_amnesia_30_min IN ('yes', 'no', '')),
    dangerous_mechanism VARCHAR(5) NOT NULL DEFAULT '' CHECK (dangerous_mechanism IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_canadian_ct_head_rule_patient_id ON canadian_ct_head_rule.canadian_ct_head_rule (patient_id);
CREATE INDEX idx_canadian_ct_head_rule_clinician_id ON canadian_ct_head_rule.canadian_ct_head_rule (clinician_id);

CREATE TRIGGER trg_canadian_ct_head_rule_updated_at
    BEFORE UPDATE ON canadian_ct_head_rule.canadian_ct_head_rule
    FOR EACH ROW
    EXECUTE FUNCTION canadian_ct_head_rule.set_updated_at();

COMMENT ON TABLE canadian_ct_head_rule.canadian_ct_head_rule IS 'Canadian CT Head Rule assessment record.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.gcs_under_15_at_2h IS 'GCS < 15 at 2 hours.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.open_or_depressed_skull_fracture IS 'Suspected open or depressed skull fracture.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.basal_skull_fracture_sign IS 'Sign of basal skull fracture.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.vomiting_two_or_more IS 'Two or more episodes of vomiting.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.age_65_or_older IS 'Age >= 65 years.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.retrograde_amnesia_30_min IS 'Retrograde amnesia >= 30 min.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.dangerous_mechanism IS 'Dangerous mechanism of injury.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule.clinical_notes IS 'Clinical notes.';
