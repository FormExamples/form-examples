-- Computed PHQ-9 Patient Health Questionnaire (Depression Severity) grading result.

CREATE TABLE phq_9_depression_scale.phq9_depression_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    phq9_depression_id UUID NOT NULL UNIQUE REFERENCES phq_9_depression_scale.phq9_depression(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('minimal-depression', 'mild-depression', 'moderate-depression', 'moderately-severe-depression', 'severe-depression', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_phq9_depression_grade_updated_at
    BEFORE UPDATE ON phq_9_depression_scale.phq9_depression_grade
    FOR EACH ROW
    EXECUTE FUNCTION phq_9_depression_scale.set_updated_at();

COMMENT ON TABLE phq_9_depression_scale.phq9_depression_grade IS 'Computed PHQ-9 Patient Health Questionnaire (Depression Severity) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.phq9_depression_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.score IS 'Total PHQ-9 score (0-27).';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.risk_band IS 'PHQ-9 depression severity band.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.recommended_action IS 'Recommended depression management action.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
