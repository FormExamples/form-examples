-- Main PASI — Psoriasis Area and Severity Index record.

CREATE TABLE pasi_psoriasis_area_and_severity_index.pasi_psoriasis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES pasi_psoriasis_area_and_severity_index.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES pasi_psoriasis_area_and_severity_index.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('dermatology', 'biologics-clinic', 'primary-care', '')),
    head_area INTEGER CHECK (head_area IS NULL OR head_area BETWEEN 0 AND 6),
    head_severity_sum INTEGER CHECK (head_severity_sum IS NULL OR head_severity_sum BETWEEN 0 AND 12),
    upper_area INTEGER CHECK (upper_area IS NULL OR upper_area BETWEEN 0 AND 6),
    upper_severity_sum INTEGER CHECK (upper_severity_sum IS NULL OR upper_severity_sum BETWEEN 0 AND 12),
    trunk_area INTEGER CHECK (trunk_area IS NULL OR trunk_area BETWEEN 0 AND 6),
    trunk_severity_sum INTEGER CHECK (trunk_severity_sum IS NULL OR trunk_severity_sum BETWEEN 0 AND 12),
    lower_area INTEGER CHECK (lower_area IS NULL OR lower_area BETWEEN 0 AND 6),
    lower_severity_sum INTEGER CHECK (lower_severity_sum IS NULL OR lower_severity_sum BETWEEN 0 AND 12),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_pasi_psoriasis_patient_id ON pasi_psoriasis_area_and_severity_index.pasi_psoriasis (patient_id);
CREATE INDEX idx_pasi_psoriasis_clinician_id ON pasi_psoriasis_area_and_severity_index.pasi_psoriasis (clinician_id);

CREATE TRIGGER trg_pasi_psoriasis_updated_at
    BEFORE UPDATE ON pasi_psoriasis_area_and_severity_index.pasi_psoriasis
    FOR EACH ROW
    EXECUTE FUNCTION pasi_psoriasis_area_and_severity_index.set_updated_at();

COMMENT ON TABLE pasi_psoriasis_area_and_severity_index.pasi_psoriasis IS 'Psoriasis Area and Severity Index (PASI) record.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.head_area IS 'Head area score (0-6).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.head_severity_sum IS 'Head E+I+D sum (0-12).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.upper_area IS 'Upper limbs area score (0-6).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.upper_severity_sum IS 'Upper limbs E+I+D sum (0-12).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.trunk_area IS 'Trunk area score (0-6).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.trunk_severity_sum IS 'Trunk E+I+D sum (0-12).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.lower_area IS 'Lower limbs area score (0-6).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.lower_severity_sum IS 'Lower limbs E+I+D sum (0-12).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis.clinical_notes IS 'Dermatology notes.';
