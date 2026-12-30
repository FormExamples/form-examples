-- Main APRI — AST-to-Platelet Ratio Index Calculator record.

CREATE TABLE apri_liver_fibrosis_score_calculator.apri_fibrosis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES apri_liver_fibrosis_score_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES apri_liver_fibrosis_score_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('hepatology', 'primary-care', 'infectious-diseases', '')),
    ast_u_l NUMERIC(6,1) CHECK (ast_u_l IS NULL OR ast_u_l BETWEEN 5 AND 5000),
    ast_upper_limit_normal_u_l NUMERIC(4,1) CHECK (ast_upper_limit_normal_u_l IS NULL OR ast_upper_limit_normal_u_l BETWEEN 15 AND 80),
    platelets_10e9_l NUMERIC(6,1) CHECK (platelets_10e9_l IS NULL OR platelets_10e9_l BETWEEN 10 AND 1200),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_apri_fibrosis_patient_id ON apri_liver_fibrosis_score_calculator.apri_fibrosis (patient_id);
CREATE INDEX idx_apri_fibrosis_clinician_id ON apri_liver_fibrosis_score_calculator.apri_fibrosis (clinician_id);

CREATE TRIGGER trg_apri_fibrosis_updated_at
    BEFORE UPDATE ON apri_liver_fibrosis_score_calculator.apri_fibrosis
    FOR EACH ROW
    EXECUTE FUNCTION apri_liver_fibrosis_score_calculator.set_updated_at();

COMMENT ON TABLE apri_liver_fibrosis_score_calculator.apri_fibrosis IS 'AST-to-Platelet Ratio Index (APRI) non-invasive liver fibrosis record.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.ast_u_l IS 'Serum AST (U/L).';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.ast_upper_limit_normal_u_l IS 'AST lab upper limit of normal (U/L).';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.platelets_10e9_l IS 'Platelet count (10^9/L).';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis.clinical_notes IS 'Fibrosis assessment notes.';
