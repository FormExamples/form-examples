-- Main Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator record.

CREATE TABLE warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES warfarin_time_in_therapeutic_range_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES warfarin_time_in_therapeutic_range_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('anticoagulation-clinic', 'primary-care', 'pharmacy', '')),
    total_inr_tests INTEGER CHECK (total_inr_tests IS NULL OR total_inr_tests BETWEEN 1 AND 100),
    tests_in_range INTEGER CHECK (tests_in_range IS NULL OR tests_in_range BETWEEN 0 AND 100),
    latest_inr NUMERIC(4,1) CHECK (latest_inr IS NULL OR latest_inr BETWEEN 0.7 AND 20.0),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_warfarin_ttr_calc_patient_id ON warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc (patient_id);
CREATE INDEX idx_warfarin_ttr_calc_clinician_id ON warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc (clinician_id);

CREATE TRIGGER trg_warfarin_ttr_calc_updated_at
    BEFORE UPDATE ON warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc
    FOR EACH ROW
    EXECUTE FUNCTION warfarin_time_in_therapeutic_range_calculator.set_updated_at();

COMMENT ON TABLE warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc IS 'Warfarin Time in Therapeutic Range (TTR) and INR safety record.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.total_inr_tests IS 'Total INR tests in 6 months.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.tests_in_range IS 'INR tests in therapeutic range.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.latest_inr IS 'Most recent INR.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc.clinical_notes IS 'Anticoagulation notes.';
