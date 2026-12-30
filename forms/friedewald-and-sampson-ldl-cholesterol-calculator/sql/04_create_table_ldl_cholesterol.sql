-- Main LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) record.

CREATE TABLE friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES friedewald_and_sampson_ldl_cholesterol_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES friedewald_and_sampson_ldl_cholesterol_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'cardiology', 'endocrinology', '')),
    total_cholesterol_mmol_l NUMERIC(4,2) CHECK (total_cholesterol_mmol_l IS NULL OR total_cholesterol_mmol_l BETWEEN 1.5 AND 20.0),
    hdl_cholesterol_mmol_l NUMERIC(4,2) CHECK (hdl_cholesterol_mmol_l IS NULL OR hdl_cholesterol_mmol_l BETWEEN 0.2 AND 5.0),
    triglycerides_mmol_l NUMERIC(5,2) CHECK (triglycerides_mmol_l IS NULL OR triglycerides_mmol_l BETWEEN 0.2 AND 25.0),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ldl_cholesterol_patient_id ON friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol (patient_id);
CREATE INDEX idx_ldl_cholesterol_clinician_id ON friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol (clinician_id);

CREATE TRIGGER trg_ldl_cholesterol_updated_at
    BEFORE UPDATE ON friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol
    FOR EACH ROW
    EXECUTE FUNCTION friedewald_and_sampson_ldl_cholesterol_calculator.set_updated_at();

COMMENT ON TABLE friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol IS 'Friedewald and NIH Sampson 2020 LDL cholesterol calculation record.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.total_cholesterol_mmol_l IS 'Total cholesterol (mmol/L).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.hdl_cholesterol_mmol_l IS 'HDL cholesterol (mmol/L).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.triglycerides_mmol_l IS 'Triglycerides (mmol/L).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol.clinical_notes IS 'Lipid management notes.';
