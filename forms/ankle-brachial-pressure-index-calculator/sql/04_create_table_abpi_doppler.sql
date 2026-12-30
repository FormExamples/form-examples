-- Main Ankle-Brachial Pressure Index (ABPI / ABI) Calculator record.

CREATE TABLE ankle_brachial_pressure_index_calculator.abpi_doppler (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES ankle_brachial_pressure_index_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES ankle_brachial_pressure_index_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('vascular-clinic', 'primary-care', 'podiatry', '')),
    left_brachial_mm_hg INTEGER CHECK (left_brachial_mm_hg IS NULL OR left_brachial_mm_hg BETWEEN 50 AND 260),
    right_brachial_mm_hg INTEGER CHECK (right_brachial_mm_hg IS NULL OR right_brachial_mm_hg BETWEEN 50 AND 260),
    highest_ankle_mm_hg INTEGER CHECK (highest_ankle_mm_hg IS NULL OR highest_ankle_mm_hg BETWEEN 0 AND 300),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_abpi_doppler_patient_id ON ankle_brachial_pressure_index_calculator.abpi_doppler (patient_id);
CREATE INDEX idx_abpi_doppler_clinician_id ON ankle_brachial_pressure_index_calculator.abpi_doppler (clinician_id);

CREATE TRIGGER trg_abpi_doppler_updated_at
    BEFORE UPDATE ON ankle_brachial_pressure_index_calculator.abpi_doppler
    FOR EACH ROW
    EXECUTE FUNCTION ankle_brachial_pressure_index_calculator.set_updated_at();

COMMENT ON TABLE ankle_brachial_pressure_index_calculator.abpi_doppler IS 'Ankle-Brachial Pressure Index (ABPI) Doppler record.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.left_brachial_mm_hg IS 'Left brachial systolic BP (mmHg).';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.right_brachial_mm_hg IS 'Right brachial systolic BP (mmHg).';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.highest_ankle_mm_hg IS 'Highest ankle systolic BP (mmHg).';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler.clinical_notes IS 'Vascular Doppler notes.';
