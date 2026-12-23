CREATE TABLE respirology_assessment.assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    patient_id UUID NOT NULL
        REFERENCES respirology_assessment.patient(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'submitted', 'reviewed', 'urgent')),
    fev1 NUMERIC(5,1)
        CHECK (fev1 >= 0),
    fvc NUMERIC(5,1)
        CHECK (fvc >= 0),
    fev1_fvc_ratio NUMERIC(5,1)
        CHECK (fev1_fvc_ratio >= 0),
    dlco NUMERIC(5,1)
        CHECK (dlco >= 0),
    tlc NUMERIC(5,1)
        CHECK (tlc >= 0),
    oxygen_saturation NUMERIC(4,1)
        CHECK (oxygen_saturation >= 0 AND oxygen_saturation <= 100),
    osa_screen_snoring VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_snoring IN ('yes', 'no', '')),
    osa_screen_tired VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_tired IN ('yes', 'no', '')),
    osa_screen_observed_apnoea VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_observed_apnoea IN ('yes', 'no', '')),
    osa_screen_hypertension VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_hypertension IN ('yes', 'no', '')),
    osa_screen_bmi_over35 VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_bmi_over35 IN ('yes', 'no', '')),
    osa_screen_age50_plus VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_age50_plus IN ('yes', 'no', '')),
    osa_screen_neck_over40cm VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_neck_over40cm IN ('yes', 'no', '')),
    osa_screen_male VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (osa_screen_male IN ('yes', 'no', '')),
    stop_bang_score INTEGER
        CHECK (stop_bang_score >= 0 AND stop_bang_score <= 8)
);

CREATE TRIGGER trigger_assessment_updated_at
    BEFORE UPDATE ON respirology_assessment.assessment
    FOR EACH ROW
    EXECUTE FUNCTION respirology_assessment.set_updated_at();

COMMENT ON TABLE respirology_assessment.assessment IS
    'Respirology assessment form. Parent entity for all sections covering the MRC (Medical Research Council) Dyspnoea Scale evaluation.';
COMMENT ON COLUMN respirology_assessment.assessment.patient_id IS
    'Foreign key to the patient who owns this assessment.';
COMMENT ON COLUMN respirology_assessment.assessment.status IS
    'Lifecycle status: draft, submitted, reviewed, or urgent.';
COMMENT ON COLUMN respirology_assessment.assessment.fev1 IS
    'FEV1 as a percentage of the predicted value.';
COMMENT ON COLUMN respirology_assessment.assessment.fvc IS
    'FVC as a percentage of the predicted value.';
COMMENT ON COLUMN respirology_assessment.assessment.fev1_fvc_ratio IS
    'FEV1/FVC ratio as a percentage.';
COMMENT ON COLUMN respirology_assessment.assessment.dlco IS
    'Gas transfer (DLCO) as a percentage of the predicted value.';
COMMENT ON COLUMN respirology_assessment.assessment.tlc IS
    'Total lung capacity as a percentage of the predicted value.';
COMMENT ON COLUMN respirology_assessment.assessment.oxygen_saturation IS
    'Oxygen saturation (SpO2) as a percentage.';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_snoring IS
    'STOP-Bang item: loud snoring (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_tired IS
    'STOP-Bang item: tired or sleepy in the daytime (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_observed_apnoea IS
    'STOP-Bang item: observed to stop breathing in sleep (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_hypertension IS
    'STOP-Bang item: high blood pressure (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_bmi_over35 IS
    'STOP-Bang item: BMI over 35 kg/m2 (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_age50_plus IS
    'STOP-Bang item: aged 50 or over (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_neck_over40cm IS
    'STOP-Bang item: neck circumference over 40 cm (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.osa_screen_male IS
    'STOP-Bang item: male (yes, no, or empty string if unanswered).';
COMMENT ON COLUMN respirology_assessment.assessment.stop_bang_score IS
    'STOP-Bang total (0-8). Null while an answer it needs is missing.';

COMMENT ON COLUMN respirology_assessment.assessment.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN respirology_assessment.assessment.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN respirology_assessment.assessment.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN respirology_assessment.assessment.deleted_at IS
    'Timestamp when this row was deleted.';
