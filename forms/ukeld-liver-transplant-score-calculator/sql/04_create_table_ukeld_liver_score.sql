-- Main UKELD — UK Model for End-Stage Liver Disease Calculator record.

CREATE TABLE ukeld_liver_transplant_score_calculator.ukeld_liver_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES ukeld_liver_transplant_score_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES ukeld_liver_transplant_score_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('hepatology', 'inpatient', '')),
    inr NUMERIC(4,2) CHECK (inr IS NULL OR inr BETWEEN 0.8 AND 12.0),
    creatinine_umol_l NUMERIC(6,1) CHECK (creatinine_umol_l IS NULL OR creatinine_umol_l BETWEEN 20 AND 1000),
    bilirubin_umol_l NUMERIC(6,1) CHECK (bilirubin_umol_l IS NULL OR bilirubin_umol_l BETWEEN 2 AND 1200),
    sodium_mmol_l NUMERIC(5,1) CHECK (sodium_mmol_l IS NULL OR sodium_mmol_l BETWEEN 110 AND 160),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ukeld_liver_score_patient_id ON ukeld_liver_transplant_score_calculator.ukeld_liver_score (patient_id);
CREATE INDEX idx_ukeld_liver_score_clinician_id ON ukeld_liver_transplant_score_calculator.ukeld_liver_score (clinician_id);

CREATE TRIGGER trg_ukeld_liver_score_updated_at
    BEFORE UPDATE ON ukeld_liver_transplant_score_calculator.ukeld_liver_score
    FOR EACH ROW
    EXECUTE FUNCTION ukeld_liver_transplant_score_calculator.set_updated_at();

COMMENT ON TABLE ukeld_liver_transplant_score_calculator.ukeld_liver_score IS 'NHSBT UKELD liver-transplant eligibility score record.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.inr IS 'INR.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.creatinine_umol_l IS 'Serum creatinine (umol/L).';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.bilirubin_umol_l IS 'Serum bilirubin (umol/L).';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.sodium_mmol_l IS 'Serum sodium (mmol/L).';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score.clinical_notes IS 'Hepatology notes.';
