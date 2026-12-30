-- Main Paediatric eGFR Calculator (Bedside Schwartz Equation) record.

CREATE TABLE paediatric_schwartz_egfr_calculator.schwartz_paed_egfr (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES paediatric_schwartz_egfr_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES paediatric_schwartz_egfr_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatric-nephrology', 'paediatrics', 'pharmacy', '')),
    height_cm NUMERIC(5,1) CHECK (height_cm IS NULL OR height_cm BETWEEN 45 AND 200),
    serum_creatinine_umol_l NUMERIC(6,1) CHECK (serum_creatinine_umol_l IS NULL OR serum_creatinine_umol_l BETWEEN 10 AND 1500),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_schwartz_paed_egfr_patient_id ON paediatric_schwartz_egfr_calculator.schwartz_paed_egfr (patient_id);
CREATE INDEX idx_schwartz_paed_egfr_clinician_id ON paediatric_schwartz_egfr_calculator.schwartz_paed_egfr (clinician_id);

CREATE TRIGGER trg_schwartz_paed_egfr_updated_at
    BEFORE UPDATE ON paediatric_schwartz_egfr_calculator.schwartz_paed_egfr
    FOR EACH ROW
    EXECUTE FUNCTION paediatric_schwartz_egfr_calculator.set_updated_at();

COMMENT ON TABLE paediatric_schwartz_egfr_calculator.schwartz_paed_egfr IS 'Bedside Schwartz paediatric eGFR calculation record.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.height_cm IS 'Child height (cm).';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.serum_creatinine_umol_l IS 'Serum creatinine (umol/L).';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr.clinical_notes IS 'Paediatric renal notes.';
