-- Main Acute Gout Clinical Diagnostic Rule (Janssens) record.

CREATE TABLE gout_diagnostic_rule.gout_diagnostic (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES gout_diagnostic_rule.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES gout_diagnostic_rule.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'rheumatology', 'emergency', '')),
    male_sex VARCHAR(5) NOT NULL DEFAULT '' CHECK (male_sex IN ('yes', 'no', '')),
    previous_attack VARCHAR(5) NOT NULL DEFAULT '' CHECK (previous_attack IN ('yes', 'no', '')),
    onset_within_1_day VARCHAR(5) NOT NULL DEFAULT '' CHECK (onset_within_1_day IN ('yes', 'no', '')),
    joint_redness VARCHAR(5) NOT NULL DEFAULT '' CHECK (joint_redness IN ('yes', 'no', '')),
    first_mtp_joint VARCHAR(5) NOT NULL DEFAULT '' CHECK (first_mtp_joint IN ('yes', 'no', '')),
    hypertension_or_cvd VARCHAR(5) NOT NULL DEFAULT '' CHECK (hypertension_or_cvd IN ('yes', 'no', '')),
    uric_acid_high VARCHAR(5) NOT NULL DEFAULT '' CHECK (uric_acid_high IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_gout_diagnostic_patient_id ON gout_diagnostic_rule.gout_diagnostic (patient_id);
CREATE INDEX idx_gout_diagnostic_clinician_id ON gout_diagnostic_rule.gout_diagnostic (clinician_id);

CREATE TRIGGER trg_gout_diagnostic_updated_at
    BEFORE UPDATE ON gout_diagnostic_rule.gout_diagnostic
    FOR EACH ROW
    EXECUTE FUNCTION gout_diagnostic_rule.set_updated_at();

COMMENT ON TABLE gout_diagnostic_rule.gout_diagnostic IS 'Janssens acute gout diagnostic rule assessment record.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.male_sex IS 'Male sex (+2).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.previous_attack IS 'Previous arthritis attack (+2).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.onset_within_1_day IS 'Peak onset within 1 day (+0.5).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.joint_redness IS 'Joint redness (+1).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.first_mtp_joint IS 'First MTP joint involvement (+2.5).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.hypertension_or_cvd IS 'Hypertension or CVD (+1.5).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.uric_acid_high IS 'Serum uric acid over 0.35 mmol/L (+3.5).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic.clinical_notes IS 'Joint assessment notes.';
