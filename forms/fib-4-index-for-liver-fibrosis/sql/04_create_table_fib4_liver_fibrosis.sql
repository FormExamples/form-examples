-- Main FIB-4 Index for Liver Fibrosis record.

CREATE TABLE fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES fib_4_index_for_liver_fibrosis.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES fib_4_index_for_liver_fibrosis.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'hepatology-clinic', 'gastroenterology', 'inpatient-ward', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 18 AND 120),
    ast_u_l NUMERIC(6,1) CHECK (ast_u_l IS NULL OR ast_u_l BETWEEN 1 AND 5000),
    alt_u_l NUMERIC(6,1) CHECK (alt_u_l IS NULL OR alt_u_l BETWEEN 1 AND 5000),
    platelets_10e9_l NUMERIC(6,1) CHECK (platelets_10e9_l IS NULL OR platelets_10e9_l BETWEEN 5 AND 1500),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_fib4_liver_fibrosis_patient_id ON fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis (patient_id);
CREATE INDEX idx_fib4_liver_fibrosis_clinician_id ON fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis (clinician_id);

CREATE TRIGGER trg_fib4_liver_fibrosis_updated_at
    BEFORE UPDATE ON fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis
    FOR EACH ROW
    EXECUTE FUNCTION fib_4_index_for_liver_fibrosis.set_updated_at();

COMMENT ON TABLE fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis IS 'FIB-4 Index non-invasive liver fibrosis assessment record.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.age_years IS 'Patient age in years.';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.ast_u_l IS 'Serum AST (U/L).';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.alt_u_l IS 'Serum ALT (U/L).';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.platelets_10e9_l IS 'Platelet count (10^9/L).';
COMMENT ON COLUMN fib_4_index_for_liver_fibrosis.fib4_liver_fibrosis.clinical_notes IS 'Clinical notes.';
