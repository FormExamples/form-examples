-- Main Creatinine Clearance Calculator (Cockcroft-Gault) record.

CREATE TABLE creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES creatinine_clearance_cockcroft_gault_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES creatinine_clearance_cockcroft_gault_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('pharmacy', 'inpatient', 'outpatient', 'oncology', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 18 AND 120),
    dosing_weight_kg NUMERIC(5,1) CHECK (dosing_weight_kg IS NULL OR dosing_weight_kg BETWEEN 25 AND 250),
    serum_creatinine_umol_l NUMERIC(6,1) CHECK (serum_creatinine_umol_l IS NULL OR serum_creatinine_umol_l BETWEEN 20 AND 2000),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('male', 'female', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_cockcroft_gault_patient_id ON creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault (patient_id);
CREATE INDEX idx_cockcroft_gault_clinician_id ON creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault (clinician_id);

CREATE TRIGGER trg_cockcroft_gault_updated_at
    BEFORE UPDATE ON creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault
    FOR EACH ROW
    EXECUTE FUNCTION creatinine_clearance_cockcroft_gault_calculator.set_updated_at();

COMMENT ON TABLE creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault IS 'Cockcroft-Gault creatinine clearance drug-dosing calculation record.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.age_years IS 'Patient age in years.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.dosing_weight_kg IS 'Dosing weight in kg.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.serum_creatinine_umol_l IS 'Serum creatinine (umol/L).';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.sex IS 'Biological sex.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault.clinical_notes IS 'Renal dosing notes.';
