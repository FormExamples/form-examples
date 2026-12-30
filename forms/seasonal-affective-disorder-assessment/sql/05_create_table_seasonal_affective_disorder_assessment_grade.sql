CREATE TABLE seasonal_affective_disorder_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES seasonal_affective_disorder_assessment.assessment(id) ON DELETE CASCADE,
    gss_total INTEGER
        CHECK (gss_total >= 0 AND gss_total <= 24),
    gss_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (gss_category IN ('no-sad', 'subsyndromal', 'sad-likely', '')),
    phq9_total INTEGER
        CHECK (phq9_total >= 0 AND phq9_total <= 27),
    phq9_severity VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (phq9_severity IN ('minimal', 'mild', 'moderate', 'moderately-severe', 'severe', '')),
    combined_severity VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (combined_severity IN ('no-sad', 'mild', 'moderate', 'severe', 'critical', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON seasonal_affective_disorder_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION seasonal_affective_disorder_assessment.set_updated_at();

COMMENT ON TABLE seasonal_affective_disorder_assessment.grade IS
    'Computed SAD grading result. SPAQ GSS 0-24, PHQ-9 0-27, combined severity. One-to-one child of assessment.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.gss_total IS
    'SPAQ Global Seasonality Score total (0-24). Null while an answer it needs is missing.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.gss_category IS
    'GSS category: no-sad (0-7), subsyndromal (8-10), sad-likely (11-24), or empty.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.phq9_total IS
    'PHQ-9 total score (0-27). Null while an answer it needs is missing.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.phq9_severity IS
    'PHQ-9 severity: minimal (0-4), mild (5-9), moderate (10-14), moderately-severe (15-19), severe (20-27), or empty.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.combined_severity IS
    'Combined severity integrating GSS and PHQ-9: no-sad, mild, moderate, severe, critical, or empty.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN seasonal_affective_disorder_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
