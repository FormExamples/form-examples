-- Main A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator record.

CREATE TABLE a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES a_a_oxygen_gradient_and_p_f_ratio_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES a_a_oxygen_gradient_and_p_f_ratio_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'emergency', 'respiratory', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 1 AND 120),
    fio2_percent INTEGER CHECK (fio2_percent IS NULL OR fio2_percent BETWEEN 21 AND 100),
    pao2_mm_hg NUMERIC(5,1) CHECK (pao2_mm_hg IS NULL OR pao2_mm_hg BETWEEN 20 AND 600),
    paco2_mm_hg NUMERIC(5,1) CHECK (paco2_mm_hg IS NULL OR paco2_mm_hg BETWEEN 10 AND 130),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_aa_pf_oxygen_patient_id ON a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen (patient_id);
CREATE INDEX idx_aa_pf_oxygen_clinician_id ON a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen (clinician_id);

CREATE TRIGGER trg_aa_pf_oxygen_updated_at
    BEFORE UPDATE ON a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen
    FOR EACH ROW
    EXECUTE FUNCTION a_a_oxygen_gradient_and_p_f_ratio_calculator.set_updated_at();

COMMENT ON TABLE a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen IS 'A-a oxygen gradient and PaO2/FiO2 ratio calculation record.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.age_years IS 'Age in years.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.fio2_percent IS 'Inspired FiO2 percentage.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.pao2_mm_hg IS 'Arterial PaO2 (mmHg).';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.paco2_mm_hg IS 'Arterial PaCO2 (mmHg).';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen.clinical_notes IS 'Respiratory notes.';
