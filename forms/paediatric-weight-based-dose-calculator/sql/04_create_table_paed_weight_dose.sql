-- Main Paediatric Weight-Based Dose & Liquid Volume Calculator record.

CREATE TABLE paediatric_weight_based_dose_calculator.paed_weight_dose (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES paediatric_weight_based_dose_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES paediatric_weight_based_dose_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatrics', 'pharmacy', 'primary-care', '')),
    weight_kg NUMERIC(5,1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 1 AND 120),
    mg_per_kg_per_day NUMERIC(6,2) CHECK (mg_per_kg_per_day IS NULL OR mg_per_kg_per_day BETWEEN 0.1 AND 400),
    doses_per_day INTEGER CHECK (doses_per_day IS NULL OR doses_per_day BETWEEN 1 AND 6),
    adult_max_single_dose_mg NUMERIC(7,1) CHECK (adult_max_single_dose_mg IS NULL OR adult_max_single_dose_mg BETWEEN 1 AND 4000),
    suspension_mg_per_5_ml NUMERIC(6,1) CHECK (suspension_mg_per_5_ml IS NULL OR suspension_mg_per_5_ml BETWEEN 1 AND 2000),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_paed_weight_dose_patient_id ON paediatric_weight_based_dose_calculator.paed_weight_dose (patient_id);
CREATE INDEX idx_paed_weight_dose_clinician_id ON paediatric_weight_based_dose_calculator.paed_weight_dose (clinician_id);

CREATE TRIGGER trg_paed_weight_dose_updated_at
    BEFORE UPDATE ON paediatric_weight_based_dose_calculator.paed_weight_dose
    FOR EACH ROW
    EXECUTE FUNCTION paediatric_weight_based_dose_calculator.set_updated_at();

COMMENT ON TABLE paediatric_weight_based_dose_calculator.paed_weight_dose IS 'Paediatric weight-based medication dose and liquid volume calculation record.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.weight_kg IS 'Child weight (kg).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.mg_per_kg_per_day IS 'Daily target dose (mg/kg/day).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.doses_per_day IS 'Divided doses per day.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.adult_max_single_dose_mg IS 'Adult maximum single dose cap (mg).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.suspension_mg_per_5_ml IS 'Liquid strength (mg per 5 mL).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose.clinical_notes IS 'Paediatric prescribing notes.';
