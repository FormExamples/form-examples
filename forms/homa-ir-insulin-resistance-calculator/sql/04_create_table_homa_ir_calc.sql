-- Main HOMA-IR Insulin Resistance Calculator record.

CREATE TABLE homa_ir_insulin_resistance_calculator.homa_ir_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES homa_ir_insulin_resistance_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES homa_ir_insulin_resistance_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('endocrinology', 'primary-care', 'obstetrics', '')),
    fasting_glucose_mmol_l NUMERIC(4,1) CHECK (fasting_glucose_mmol_l IS NULL OR fasting_glucose_mmol_l BETWEEN 0.5 AND 100.0),
    fasting_insulin_mu_l NUMERIC(5,1) CHECK (fasting_insulin_mu_l IS NULL OR fasting_insulin_mu_l BETWEEN 0.5 AND 300.0),
    fasting_confirmed VARCHAR(5) NOT NULL DEFAULT '' CHECK (fasting_confirmed IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_homa_ir_calc_patient_id ON homa_ir_insulin_resistance_calculator.homa_ir_calc (patient_id);
CREATE INDEX idx_homa_ir_calc_clinician_id ON homa_ir_insulin_resistance_calculator.homa_ir_calc (clinician_id);

CREATE TRIGGER trg_homa_ir_calc_updated_at
    BEFORE UPDATE ON homa_ir_insulin_resistance_calculator.homa_ir_calc
    FOR EACH ROW
    EXECUTE FUNCTION homa_ir_insulin_resistance_calculator.set_updated_at();

COMMENT ON TABLE homa_ir_insulin_resistance_calculator.homa_ir_calc IS 'HOMA-IR insulin resistance calculation record.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.fasting_glucose_mmol_l IS 'Fasting glucose (mmol/L).';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.fasting_insulin_mu_l IS 'Fasting insulin (uU/mL).';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.fasting_confirmed IS 'Overnight fasting confirmed.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc.clinical_notes IS 'Metabolic notes.';
