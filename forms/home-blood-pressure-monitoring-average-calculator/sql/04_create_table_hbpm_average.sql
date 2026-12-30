-- Main Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) record.

CREATE TABLE home_blood_pressure_monitoring_average_calculator.hbpm_average (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES home_blood_pressure_monitoring_average_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES home_blood_pressure_monitoring_average_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'self-assessment', 'cardiology', '')),
    day2_sbp INTEGER CHECK (day2_sbp IS NULL OR day2_sbp BETWEEN 70 AND 260),
    day2_dbp INTEGER CHECK (day2_dbp IS NULL OR day2_dbp BETWEEN 40 AND 160),
    day3_sbp INTEGER CHECK (day3_sbp IS NULL OR day3_sbp BETWEEN 70 AND 260),
    day3_dbp INTEGER CHECK (day3_dbp IS NULL OR day3_dbp BETWEEN 40 AND 160),
    day4_sbp INTEGER CHECK (day4_sbp IS NULL OR day4_sbp BETWEEN 70 AND 260),
    day4_dbp INTEGER CHECK (day4_dbp IS NULL OR day4_dbp BETWEEN 40 AND 160),
    day5_sbp INTEGER CHECK (day5_sbp IS NULL OR day5_sbp BETWEEN 70 AND 260),
    day5_dbp INTEGER CHECK (day5_dbp IS NULL OR day5_dbp BETWEEN 40 AND 160),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_hbpm_average_patient_id ON home_blood_pressure_monitoring_average_calculator.hbpm_average (patient_id);
CREATE INDEX idx_hbpm_average_clinician_id ON home_blood_pressure_monitoring_average_calculator.hbpm_average (clinician_id);

CREATE TRIGGER trg_hbpm_average_updated_at
    BEFORE UPDATE ON home_blood_pressure_monitoring_average_calculator.hbpm_average
    FOR EACH ROW
    EXECUTE FUNCTION home_blood_pressure_monitoring_average_calculator.set_updated_at();

COMMENT ON TABLE home_blood_pressure_monitoring_average_calculator.hbpm_average IS 'NICE NG136 home blood pressure monitoring average calculation record.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day2_sbp IS 'Day 2 mean systolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day2_dbp IS 'Day 2 mean diastolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day3_sbp IS 'Day 3 mean systolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day3_dbp IS 'Day 3 mean diastolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day4_sbp IS 'Day 4 mean systolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day4_dbp IS 'Day 4 mean diastolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day5_sbp IS 'Day 5 mean systolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.day5_dbp IS 'Day 5 mean diastolic BP.';
COMMENT ON COLUMN home_blood_pressure_monitoring_average_calculator.hbpm_average.clinical_notes IS 'Hypertension review notes.';
