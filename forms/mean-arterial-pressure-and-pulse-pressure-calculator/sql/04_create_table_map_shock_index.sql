-- Main Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator record.

CREATE TABLE mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES mean_arterial_pressure_and_pulse_pressure_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES mean_arterial_pressure_and_pulse_pressure_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency', 'icu', 'acute-medicine', 'obstetrics', '')),
    systolic_bp_mm_hg INTEGER CHECK (systolic_bp_mm_hg IS NULL OR systolic_bp_mm_hg BETWEEN 40 AND 280),
    diastolic_bp_mm_hg INTEGER CHECK (diastolic_bp_mm_hg IS NULL OR diastolic_bp_mm_hg BETWEEN 20 AND 180),
    heart_rate_bpm INTEGER CHECK (heart_rate_bpm IS NULL OR heart_rate_bpm BETWEEN 25 AND 240),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_map_shock_index_patient_id ON mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index (patient_id);
CREATE INDEX idx_map_shock_index_clinician_id ON mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index (clinician_id);

CREATE TRIGGER trg_map_shock_index_updated_at
    BEFORE UPDATE ON mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index
    FOR EACH ROW
    EXECUTE FUNCTION mean_arterial_pressure_and_pulse_pressure_calculator.set_updated_at();

COMMENT ON TABLE mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index IS 'Mean Arterial Pressure, Pulse Pressure, and Shock Index calculation record.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.systolic_bp_mm_hg IS 'Systolic BP (mmHg).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.diastolic_bp_mm_hg IS 'Diastolic BP (mmHg).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.heart_rate_bpm IS 'Heart rate (bpm).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index.clinical_notes IS 'Haemodynamic notes.';
