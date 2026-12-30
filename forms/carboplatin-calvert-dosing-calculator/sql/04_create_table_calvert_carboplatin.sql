-- Main Carboplatin Calvert Formula AUC Dosing Calculator record.

CREATE TABLE carboplatin_calvert_dosing_calculator.calvert_carboplatin (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES carboplatin_calvert_dosing_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES carboplatin_calvert_dosing_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('oncology', 'pharmacy', '')),
    target_auc NUMERIC(3,1) CHECK (target_auc IS NULL OR target_auc BETWEEN 1 AND 8),
    gfr_ml_min NUMERIC(5,1) CHECK (gfr_ml_min IS NULL OR gfr_ml_min BETWEEN 5 AND 250),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_calvert_carboplatin_patient_id ON carboplatin_calvert_dosing_calculator.calvert_carboplatin (patient_id);
CREATE INDEX idx_calvert_carboplatin_clinician_id ON carboplatin_calvert_dosing_calculator.calvert_carboplatin (clinician_id);

CREATE TRIGGER trg_calvert_carboplatin_updated_at
    BEFORE UPDATE ON carboplatin_calvert_dosing_calculator.calvert_carboplatin
    FOR EACH ROW
    EXECUTE FUNCTION carboplatin_calvert_dosing_calculator.set_updated_at();

COMMENT ON TABLE carboplatin_calvert_dosing_calculator.calvert_carboplatin IS 'Calvert formula carboplatin AUC chemotherapy dosing record.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.target_auc IS 'Target carboplatin AUC.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.gfr_ml_min IS 'Patient GFR (mL/min).';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin.clinical_notes IS 'SACT prescribing notes.';
