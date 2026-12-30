CREATE TABLE occupational_therapy_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES occupational_therapy_assessment.assessment(id) ON DELETE CASCADE,
    performance_mean_score NUMERIC(3,1)
        CHECK (performance_mean_score IS NULL OR (performance_mean_score >= 1.0 AND performance_mean_score <= 10.0)),
    satisfaction_mean_score NUMERIC(3,1)
        CHECK (satisfaction_mean_score IS NULL OR (satisfaction_mean_score >= 1.0 AND satisfaction_mean_score <= 10.0)),
    performance_category VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (performance_category IN ('significant-issues', 'moderate-concerns', 'good-performance', '')),
    satisfaction_category VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (satisfaction_category IN ('significant-issues', 'moderate-concerns', 'good-performance', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON occupational_therapy_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION occupational_therapy_assessment.set_updated_at();

COMMENT ON TABLE occupational_therapy_assessment.grade IS
    'Computed COPM grading result for the occupational therapy assessment. One-to-one child of assessment.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.performance_mean_score IS
    'Mean COPM performance score across all rated occupational issues (1-10).';
COMMENT ON COLUMN occupational_therapy_assessment.grade.satisfaction_mean_score IS
    'Mean COPM satisfaction score across all rated occupational issues (1-10).';
COMMENT ON COLUMN occupational_therapy_assessment.grade.performance_category IS
    'Performance category: significant-issues (<5), moderate-concerns (5-7), good-performance (>7), or empty.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.satisfaction_category IS
    'Satisfaction category: significant-issues (<5), moderate-concerns (5-7), good-performance (>7), or empty.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.graded_at IS
    'Timestamp when the COPM grading was computed.';

COMMENT ON COLUMN occupational_therapy_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN occupational_therapy_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN occupational_therapy_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
