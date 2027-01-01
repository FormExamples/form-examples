-- Main Modified Early Obstetric Warning Score (MEOWS) record.

CREATE TABLE modified_early_obstetric_warning_score.meows_assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES modified_early_obstetric_warning_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES modified_early_obstetric_warning_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('antenatal-ward', 'labour-ward', 'postnatal-ward', 'maternity-triage', 'community', '')),
    gestation_phase VARCHAR(20) NOT NULL DEFAULT '' CHECK (gestation_phase IN ('antenatal', 'intrapartum', 'postnatal', '')),
    respiratory_rate INTEGER CHECK (respiratory_rate IS NULL OR respiratory_rate BETWEEN 1 AND 80),
    oxygen_saturation INTEGER CHECK (oxygen_saturation IS NULL OR oxygen_saturation BETWEEN 50 AND 100),
    temperature_c NUMERIC(4,1) CHECK (temperature_c IS NULL OR temperature_c BETWEEN 25.0 AND 45.0),
    heart_rate INTEGER CHECK (heart_rate IS NULL OR heart_rate BETWEEN 20 AND 250),
    systolic_bp INTEGER CHECK (systolic_bp IS NULL OR systolic_bp BETWEEN 40 AND 300),
    diastolic_bp INTEGER CHECK (diastolic_bp IS NULL OR diastolic_bp BETWEEN 20 AND 200),
    neuro_response VARCHAR(20) NOT NULL DEFAULT '' CHECK (neuro_response IN ('alert', 'voice', 'pain', 'unresponsive', '')),
    proteinuria VARCHAR(25) NOT NULL DEFAULT '' CHECK (proteinuria IN ('none-or-trace', '2-plus-or-more', '')),
    pain_score VARCHAR(20) NOT NULL DEFAULT '' CHECK (pain_score IN ('0-1-mild', '2-3-severe', '')),
    lochia_abnormal VARCHAR(5) NOT NULL DEFAULT '' CHECK (lochia_abnormal IN ('yes', 'no', '')),
    looks_unwell VARCHAR(5) NOT NULL DEFAULT '' CHECK (looks_unwell IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_meows_assessment_patient_id ON modified_early_obstetric_warning_score.meows_assessment (patient_id);
CREATE INDEX idx_meows_assessment_clinician_id ON modified_early_obstetric_warning_score.meows_assessment (clinician_id);

CREATE TRIGGER trg_meows_assessment_updated_at
    BEFORE UPDATE ON modified_early_obstetric_warning_score.meows_assessment
    FOR EACH ROW
    EXECUTE FUNCTION modified_early_obstetric_warning_score.set_updated_at();

COMMENT ON TABLE modified_early_obstetric_warning_score.meows_assessment IS 'Modified Early Obstetric Warning Score (MEOWS) maternal observation record.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.assessed_at IS 'Observation timestamp.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.care_setting IS 'Maternity care setting.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.gestation_phase IS 'Pregnancy phase.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.respiratory_rate IS 'Respiratory rate (breaths/min).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.oxygen_saturation IS 'SpO2 percentage.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.temperature_c IS 'Temperature in degrees Celsius.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.heart_rate IS 'Heart rate (beats/min).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.systolic_bp IS 'Systolic BP (mmHg).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.diastolic_bp IS 'Diastolic BP (mmHg).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.neuro_response IS 'AVPU level of consciousness.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.proteinuria IS 'Urine proteinuria category.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.pain_score IS 'Maternal pain score band.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.lochia_abnormal IS 'Whether lochia is offensive or heavy.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.looks_unwell IS 'Whether woman looks clinically unwell.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment.clinical_notes IS 'Free-text clinical notes.';
