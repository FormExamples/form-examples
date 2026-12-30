-- Main Estimated Due Date (Naegele's Rule) & Gestational Age Calculator record.

CREATE TABLE estimated_due_date_and_gestational_age_calculator.edd_gestation_calc (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES estimated_due_date_and_gestational_age_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES estimated_due_date_and_gestational_age_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('antenatal-clinic', 'obstetrics', 'primary-care', '')),
    lmp_date DATE,
    reference_date DATE,
    cycle_length_days INTEGER CHECK (cycle_length_days IS NULL OR cycle_length_days BETWEEN 21 AND 45),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_edd_gestation_calc_patient_id ON estimated_due_date_and_gestational_age_calculator.edd_gestation_calc (patient_id);
CREATE INDEX idx_edd_gestation_calc_clinician_id ON estimated_due_date_and_gestational_age_calculator.edd_gestation_calc (clinician_id);

CREATE TRIGGER trg_edd_gestation_calc_updated_at
    BEFORE UPDATE ON estimated_due_date_and_gestational_age_calculator.edd_gestation_calc
    FOR EACH ROW
    EXECUTE FUNCTION estimated_due_date_and_gestational_age_calculator.set_updated_at();

COMMENT ON TABLE estimated_due_date_and_gestational_age_calculator.edd_gestation_calc IS 'Naegele''s Rule estimated due date and gestational age calculation record.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.lmp_date IS 'First day of last menstrual period.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.reference_date IS 'Assessment reference date.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.cycle_length_days IS 'Menstrual cycle length (days).';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc.clinical_notes IS 'Antenatal dating notes.';
