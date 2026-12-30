-- Main QTc Interval Calculator (Fridericia & Bazett) record.

CREATE TABLE qtc_interval_calculator.qtc_calculation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES qtc_interval_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES qtc_interval_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('cardiology', 'psychiatry', 'emergency', 'oncology', '')),
    qt_ms INTEGER CHECK (qt_ms IS NULL OR qt_ms BETWEEN 200 AND 800),
    heart_rate_bpm INTEGER CHECK (heart_rate_bpm IS NULL OR heart_rate_bpm BETWEEN 25 AND 250),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('male', 'female', '')),
    qt_prolonging_meds VARCHAR(5) NOT NULL DEFAULT '' CHECK (qt_prolonging_meds IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_qtc_calculation_patient_id ON qtc_interval_calculator.qtc_calculation (patient_id);
CREATE INDEX idx_qtc_calculation_clinician_id ON qtc_interval_calculator.qtc_calculation (clinician_id);

CREATE TRIGGER trg_qtc_calculation_updated_at
    BEFORE UPDATE ON qtc_interval_calculator.qtc_calculation
    FOR EACH ROW
    EXECUTE FUNCTION qtc_interval_calculator.set_updated_at();

COMMENT ON TABLE qtc_interval_calculator.qtc_calculation IS 'QTc interval calculation and drug-safety record.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.qt_ms IS 'Measured QT interval in milliseconds.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.heart_rate_bpm IS 'Ventricular heart rate in beats per minute.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.sex IS 'Patient sex for QTc reference threshold.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.qt_prolonging_meds IS 'Exposure to QT-prolonging medication.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation.clinical_notes IS 'ECG interpretation notes.';
