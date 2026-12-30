-- Main HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator record.

CREATE TABLE hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES hba1c_to_estimated_average_glucose_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES hba1c_to_estimated_average_glucose_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'endocrinology', 'self-assessment', '')),
    hba1c_ifcc_mmol_mol INTEGER CHECK (hba1c_ifcc_mmol_mol IS NULL OR hba1c_ifcc_mmol_mol BETWEEN 15 AND 180),
    altered_rbc_turnover VARCHAR(5) NOT NULL DEFAULT '' CHECK (altered_rbc_turnover IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_hba1c_eag_calc_patient_id ON hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc (patient_id);
CREATE INDEX idx_hba1c_eag_calc_clinician_id ON hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc (clinician_id);

CREATE TRIGGER trg_hba1c_eag_calc_updated_at
    BEFORE UPDATE ON hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc
    FOR EACH ROW
    EXECUTE FUNCTION hba1c_to_estimated_average_glucose_calculator.set_updated_at();

COMMENT ON TABLE hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc IS 'HbA1c IFCC-DCCT and ADAG estimated average glucose conversion record.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.hba1c_ifcc_mmol_mol IS 'IFCC HbA1c (mmol/mol).';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.altered_rbc_turnover IS 'Condition invalidating HbA1c reliability.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc.clinical_notes IS 'Glycaemic notes.';
