-- Main STOP-BANG Sleep Apnoea Screening Questionnaire record.

CREATE TABLE stop_bang_sleep_apnoea_screening.stop_bang_screen (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES stop_bang_sleep_apnoea_screening.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES stop_bang_sleep_apnoea_screening.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('pre-op-clinic', 'sleep-clinic', 'primary-care', 'anaesthetics', '')),
    snoring VARCHAR(5) NOT NULL DEFAULT '' CHECK (snoring IN ('yes', 'no', '')),
    tired VARCHAR(5) NOT NULL DEFAULT '' CHECK (tired IN ('yes', 'no', '')),
    observed_apnoea VARCHAR(5) NOT NULL DEFAULT '' CHECK (observed_apnoea IN ('yes', 'no', '')),
    blood_pressure VARCHAR(5) NOT NULL DEFAULT '' CHECK (blood_pressure IN ('yes', 'no', '')),
    bmi_over_35 VARCHAR(5) NOT NULL DEFAULT '' CHECK (bmi_over_35 IN ('yes', 'no', '')),
    age_over_50 VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_over_50 IN ('yes', 'no', '')),
    neck_over_40 VARCHAR(5) NOT NULL DEFAULT '' CHECK (neck_over_40 IN ('yes', 'no', '')),
    male_gender VARCHAR(5) NOT NULL DEFAULT '' CHECK (male_gender IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_stop_bang_screen_patient_id ON stop_bang_sleep_apnoea_screening.stop_bang_screen (patient_id);
CREATE INDEX idx_stop_bang_screen_clinician_id ON stop_bang_sleep_apnoea_screening.stop_bang_screen (clinician_id);

CREATE TRIGGER trg_stop_bang_screen_updated_at
    BEFORE UPDATE ON stop_bang_sleep_apnoea_screening.stop_bang_screen
    FOR EACH ROW
    EXECUTE FUNCTION stop_bang_sleep_apnoea_screening.set_updated_at();

COMMENT ON TABLE stop_bang_sleep_apnoea_screening.stop_bang_screen IS 'STOP-BANG obstructive sleep apnoea screening record.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.snoring IS 'Loud snoring.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.tired IS 'Daytime tiredness or sleepiness.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.observed_apnoea IS 'Observed apnoea during sleep.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.blood_pressure IS 'Treated for high blood pressure.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.bmi_over_35 IS 'BMI above 35 kg/m2.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.age_over_50 IS 'Age above 50 years.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.neck_over_40 IS 'Neck circumference above 40 cm.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.male_gender IS 'Male sex.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen.clinical_notes IS 'Clinical notes.';
