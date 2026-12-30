-- Main FINDRISC Type 2 Diabetes Risk Score record.

CREATE TABLE findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES findrisc_type_2_diabetes_risk_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES findrisc_type_2_diabetes_risk_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'nhs-health-check', 'community-pharmacy', 'occupational-health', '')),
    age_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (age_band IN ('under-45', '45-54', '55-64', 'over-64', '')),
    bmi_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (bmi_band IN ('under-25', '25-30', 'over-30', '')),
    waist_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (waist_band IN ('low', 'moderate', 'high', '')),
    daily_activity_30_min VARCHAR(5) NOT NULL DEFAULT '' CHECK (daily_activity_30_min IN ('yes', 'no', '')),
    daily_fruit_veg VARCHAR(20) NOT NULL DEFAULT '' CHECK (daily_fruit_veg IN ('every-day', 'not-every-day', '')),
    antihypertensive_meds VARCHAR(5) NOT NULL DEFAULT '' CHECK (antihypertensive_meds IN ('yes', 'no', '')),
    history_high_glucose VARCHAR(5) NOT NULL DEFAULT '' CHECK (history_high_glucose IN ('yes', 'no', '')),
    family_history_diabetes VARCHAR(20) NOT NULL DEFAULT '' CHECK (family_history_diabetes IN ('no', 'second-degree', 'first-degree', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_findrisc_diabetes_risk_patient_id ON findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk (patient_id);
CREATE INDEX idx_findrisc_diabetes_risk_clinician_id ON findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk (clinician_id);

CREATE TRIGGER trg_findrisc_diabetes_risk_updated_at
    BEFORE UPDATE ON findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk
    FOR EACH ROW
    EXECUTE FUNCTION findrisc_type_2_diabetes_risk_score.set_updated_at();

COMMENT ON TABLE findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk IS 'FINDRISC Type 2 Diabetes 10-year risk assessment record.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.age_band IS 'Age band.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.bmi_band IS 'BMI band.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.waist_band IS 'Sex-specific waist band.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.daily_activity_30_min IS 'Daily physical activity >=30 min.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.daily_fruit_veg IS 'Daily fruit/vegetable consumption.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.antihypertensive_meds IS 'Regular antihypertensive medication.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.history_high_glucose IS 'Prior elevated blood glucose.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.family_history_diabetes IS 'Family history of diabetes.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk.clinical_notes IS 'Clinical notes.';
