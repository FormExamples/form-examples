-- Main Kidney Failure Risk Equation (KFRE 4-Variable) record.

CREATE TABLE kidney_failure_risk_equation.kidney_failure_risk (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES kidney_failure_risk_equation.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES kidney_failure_risk_equation.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'renal-clinic', 'diabetes-clinic', 'inpatient-ward', '')),
    age_years INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 18 AND 120),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('female', 'male', '')),
    egfr_ml_min NUMERIC(5,1) CHECK (egfr_ml_min IS NULL OR egfr_ml_min BETWEEN 2 AND 150),
    uacr_mg_mmol NUMERIC(7,1) CHECK (uacr_mg_mmol IS NULL OR uacr_mg_mmol BETWEEN 0.1 AND 2000),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_kidney_failure_risk_patient_id ON kidney_failure_risk_equation.kidney_failure_risk (patient_id);
CREATE INDEX idx_kidney_failure_risk_clinician_id ON kidney_failure_risk_equation.kidney_failure_risk (clinician_id);

CREATE TRIGGER trg_kidney_failure_risk_updated_at
    BEFORE UPDATE ON kidney_failure_risk_equation.kidney_failure_risk
    FOR EACH ROW
    EXECUTE FUNCTION kidney_failure_risk_equation.set_updated_at();

COMMENT ON TABLE kidney_failure_risk_equation.kidney_failure_risk IS '4-variable Kidney Failure Risk Equation (KFRE) assessment record.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.age_years IS 'Patient age in years.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.sex IS 'Biological sex used in KFRE equation.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.egfr_ml_min IS 'eGFR in mL/min/1.73m2.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.uacr_mg_mmol IS 'Urine albumin-to-creatinine ratio (mg/mmol).';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk.clinical_notes IS 'Clinical notes.';
