CREATE TABLE mental_health_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES mental_health_assessment.assessment(id) ON DELETE CASCADE,
    phq9_total_score INTEGER
        CHECK (phq9_total_score >= 0 AND phq9_total_score <= 27),
    phq9_severity VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (phq9_severity IN ('minimal', 'mild', 'moderate', 'moderately-severe', 'severe', '')),
    gad7_total_score INTEGER
        CHECK (gad7_total_score >= 0 AND gad7_total_score <= 21),
    gad7_severity VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (gad7_severity IN ('minimal', 'mild', 'moderate', 'severe', '')),
    risk_level VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (risk_level IN ('low', 'moderate', 'high', 'imminent', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON mental_health_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION mental_health_assessment.set_updated_at();

COMMENT ON TABLE mental_health_assessment.grade IS
    'Computed PHQ-9 and GAD-7 grading result for the mental health assessment. One-to-one child of assessment.';
COMMENT ON COLUMN mental_health_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN mental_health_assessment.grade.phq9_total_score IS
    'PHQ-9 total score (0-27). Null while an answer it needs is missing.';
COMMENT ON COLUMN mental_health_assessment.grade.phq9_severity IS
    'PHQ-9 severity: minimal (0-4), mild (5-9), moderate (10-14), moderately-severe (15-19), severe (20-27).';
COMMENT ON COLUMN mental_health_assessment.grade.gad7_total_score IS
    'GAD-7 total score (0-21). Null while an answer it needs is missing.';
COMMENT ON COLUMN mental_health_assessment.grade.gad7_severity IS
    'GAD-7 severity: minimal (0-4), mild (5-9), moderate (10-14), severe (15-21).';
COMMENT ON COLUMN mental_health_assessment.grade.risk_level IS
    'Overall risk level from risk assessment: low, moderate, high, imminent, or empty string.';
COMMENT ON COLUMN mental_health_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN mental_health_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mental_health_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN mental_health_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN mental_health_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN mental_health_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mental_health_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
