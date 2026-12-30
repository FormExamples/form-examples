-- Main Winter's Formula Calculator for Metabolic Acidosis record.

CREATE TABLE winters_formula_metabolic_acidosis_calculator.winters_acidosis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES winters_formula_metabolic_acidosis_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES winters_formula_metabolic_acidosis_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'emergency', 'acute-medicine', '')),
    bicarbonate_mmol_l NUMERIC(4,1) CHECK (bicarbonate_mmol_l IS NULL OR bicarbonate_mmol_l BETWEEN 2 AND 30),
    actual_paco2_mm_hg NUMERIC(5,1) CHECK (actual_paco2_mm_hg IS NULL OR actual_paco2_mm_hg BETWEEN 8 AND 120),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_winters_acidosis_patient_id ON winters_formula_metabolic_acidosis_calculator.winters_acidosis (patient_id);
CREATE INDEX idx_winters_acidosis_clinician_id ON winters_formula_metabolic_acidosis_calculator.winters_acidosis (clinician_id);

CREATE TRIGGER trg_winters_acidosis_updated_at
    BEFORE UPDATE ON winters_formula_metabolic_acidosis_calculator.winters_acidosis
    FOR EACH ROW
    EXECUTE FUNCTION winters_formula_metabolic_acidosis_calculator.set_updated_at();

COMMENT ON TABLE winters_formula_metabolic_acidosis_calculator.winters_acidosis IS 'Winter''s Formula metabolic acidosis respiratory compensation record.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.bicarbonate_mmol_l IS 'Serum bicarbonate (mmol/L).';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.actual_paco2_mm_hg IS 'Measured arterial PaCO2 (mmHg).';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis.clinical_notes IS 'ABG interpretation notes.';
