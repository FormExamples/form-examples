-- Main Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator record.

CREATE TABLE ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES ideal_and_adjusted_body_weight_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES ideal_and_adjusted_body_weight_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'pharmacy', 'anaesthetics', '')),
    height_cm NUMERIC(5,1) CHECK (height_cm IS NULL OR height_cm BETWEEN 130 AND 225),
    actual_weight_kg NUMERIC(5,1) CHECK (actual_weight_kg IS NULL OR actual_weight_kg BETWEEN 25 AND 300),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('male', 'female', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ibw_adjbw_calc_patient_id ON ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc (patient_id);
CREATE INDEX idx_ibw_adjbw_calc_clinician_id ON ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc (clinician_id);

CREATE TRIGGER trg_ibw_adjbw_calc_updated_at
    BEFORE UPDATE ON ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc
    FOR EACH ROW
    EXECUTE FUNCTION ideal_and_adjusted_body_weight_calculator.set_updated_at();

COMMENT ON TABLE ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc IS 'Devine IBW, Adjusted BW, and ARDS PBW tidal volume calculation record.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.height_cm IS 'Height (cm).';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.actual_weight_kg IS 'Actual weight (kg).';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.sex IS 'Biological sex.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc.clinical_notes IS 'Ventilation/dosing notes.';
