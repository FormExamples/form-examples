CREATE TABLE mobility_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES mobility_assessment.assessment(id) ON DELETE CASCADE,
    balance_score INTEGER
        CHECK (balance_score >= 0 AND balance_score <= 16),
    gait_score INTEGER
        CHECK (gait_score >= 0 AND gait_score <= 12),
    total_tinetti_score INTEGER
        CHECK (total_tinetti_score >= 0 AND total_tinetti_score <= 28),
    fall_risk_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (fall_risk_category IN ('high_fall_risk', 'moderate_risk', 'low_risk', '')),
    tug_time_seconds NUMERIC(5,1),
    tug_risk_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (tug_risk_category IN ('normal', 'moderate_risk', 'high_risk', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON mobility_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION mobility_assessment.set_updated_at();

COMMENT ON TABLE mobility_assessment.grade IS
    'Computed Tinetti grading result for the mobility assessment. One-to-one child of assessment.';
COMMENT ON COLUMN mobility_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN mobility_assessment.grade.balance_score IS
    'Tinetti Balance sub-score (0-16). Null while an answer it needs is missing.';
COMMENT ON COLUMN mobility_assessment.grade.gait_score IS
    'Tinetti Gait sub-score (0-12). Null while an answer it needs is missing.';
COMMENT ON COLUMN mobility_assessment.grade.total_tinetti_score IS
    'Total Tinetti score (balance + gait, 0-28). <19 = high risk, 19-24 = moderate, 25-28 = low. Null while an answer it needs is missing.';
COMMENT ON COLUMN mobility_assessment.grade.fall_risk_category IS
    'Fall risk category: high_fall_risk (<19), moderate_risk (19-24), low_risk (25-28).';
COMMENT ON COLUMN mobility_assessment.grade.tug_time_seconds IS
    'Timed Up and Go test result in seconds.';
COMMENT ON COLUMN mobility_assessment.grade.tug_risk_category IS
    'TUG risk category: normal (<12s), moderate_risk (12-20s), high_risk (>20s).';
COMMENT ON COLUMN mobility_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN mobility_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mobility_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN mobility_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN mobility_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN mobility_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mobility_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
