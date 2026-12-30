CREATE TABLE patient_satisfaction_survey.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES patient_satisfaction_survey.assessment(id) ON DELETE CASCADE,
    normalized_score NUMERIC(5,1) NOT NULL DEFAULT 0
        CHECK (normalized_score >= 0 AND normalized_score <= 100),
    satisfaction_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (satisfaction_category IN ('excellent', 'good', 'satisfactory', 'poor', 'very-poor', '')),
    domain_access_score NUMERIC(5,1)
        CHECK (domain_access_score IS NULL OR (domain_access_score >= 0 AND domain_access_score <= 100)),
    domain_communication_score NUMERIC(5,1)
        CHECK (domain_communication_score IS NULL OR (domain_communication_score >= 0 AND domain_communication_score <= 100)),
    domain_clinical_care_score NUMERIC(5,1)
        CHECK (domain_clinical_care_score IS NULL OR (domain_clinical_care_score >= 0 AND domain_clinical_care_score <= 100)),
    domain_staff_score NUMERIC(5,1)
        CHECK (domain_staff_score IS NULL OR (domain_staff_score >= 0 AND domain_staff_score <= 100)),
    domain_environment_score NUMERIC(5,1)
        CHECK (domain_environment_score IS NULL OR (domain_environment_score >= 0 AND domain_environment_score <= 100)),
    domain_discharge_score NUMERIC(5,1)
        CHECK (domain_discharge_score IS NULL OR (domain_discharge_score >= 0 AND domain_discharge_score <= 100)),
    domain_overall_score NUMERIC(5,1)
        CHECK (domain_overall_score IS NULL OR (domain_overall_score >= 0 AND domain_overall_score <= 100)),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON patient_satisfaction_survey.grade
    FOR EACH ROW
    EXECUTE FUNCTION patient_satisfaction_survey.set_updated_at();

COMMENT ON TABLE patient_satisfaction_survey.grade IS
    'Computed satisfaction grading result. Normalized score 0-100 with domain sub-scores. One-to-one child of assessment.';
COMMENT ON COLUMN patient_satisfaction_survey.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.normalized_score IS
    'Overall normalized satisfaction score (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.satisfaction_category IS
    'Satisfaction category: excellent, good, satisfactory, poor, very-poor, or empty.';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_access_score IS
    'Normalized score for access and waiting times domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_communication_score IS
    'Normalized score for communication and information domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_clinical_care_score IS
    'Normalized score for clinical care quality domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_staff_score IS
    'Normalized score for staff attitude domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_environment_score IS
    'Normalized score for environment and facilities domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_discharge_score IS
    'Normalized score for discharge and follow-up domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.domain_overall_score IS
    'Normalized score for overall experience domain (0-100).';
COMMENT ON COLUMN patient_satisfaction_survey.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN patient_satisfaction_survey.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN patient_satisfaction_survey.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN patient_satisfaction_survey.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN patient_satisfaction_survey.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN patient_satisfaction_survey.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN patient_satisfaction_survey.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
