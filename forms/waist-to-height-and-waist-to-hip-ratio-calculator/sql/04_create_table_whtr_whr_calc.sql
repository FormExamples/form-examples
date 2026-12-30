-- Main Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator record.

CREATE TABLE waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES waist_to_height_and_waist_to_hip_ratio_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES waist_to_height_and_waist_to_hip_ratio_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'cardiology', 'self-assessment', '')),
    waist_cm NUMERIC(5,1) CHECK (waist_cm IS NULL OR waist_cm BETWEEN 40 AND 220),
    hip_cm NUMERIC(5,1) CHECK (hip_cm IS NULL OR hip_cm BETWEEN 50 AND 220),
    height_cm NUMERIC(5,1) CHECK (height_cm IS NULL OR height_cm BETWEEN 120 AND 230),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('male', 'female', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_whtr_whr_calc_patient_id ON waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc (patient_id);
CREATE INDEX idx_whtr_whr_calc_clinician_id ON waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc (clinician_id);

CREATE TRIGGER trg_whtr_whr_calc_updated_at
    BEFORE UPDATE ON waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc
    FOR EACH ROW
    EXECUTE FUNCTION waist_to_height_and_waist_to_hip_ratio_calculator.set_updated_at();

COMMENT ON TABLE waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc IS 'Waist-to-height and waist-to-hip central adiposity record.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.waist_cm IS 'Waist circumference (cm).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.hip_cm IS 'Hip circumference (cm).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.height_cm IS 'Height (cm).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.sex IS 'Biological sex.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc.clinical_notes IS 'Anthropometric notes.';
