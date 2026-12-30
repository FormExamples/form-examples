CREATE TABLE nutrition_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES nutrition_assessment.assessment(id) ON DELETE CASCADE,
    must_total_score INTEGER
        CHECK (must_total_score >= 0 AND must_total_score <= 6),
    must_risk_category VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (must_risk_category IN ('low', 'medium', 'high', '')),
    overall_risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_risk_level IN ('low', 'moderate', 'high', 'critical', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON nutrition_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION nutrition_assessment.set_updated_at();

COMMENT ON TABLE nutrition_assessment.grade IS
    'Computed MUST nutritional screening grading result. Total score 0 = low risk, 1 = medium risk, >=2 = high risk. One-to-one child of assessment.';
COMMENT ON COLUMN nutrition_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN nutrition_assessment.grade.must_total_score IS
    'MUST total score (sum of steps 1-3), range 0-6. Null while an answer it needs is missing.';
COMMENT ON COLUMN nutrition_assessment.grade.must_risk_category IS
    'MUST risk category: low (score 0), medium (score 1), high (score >=2), or empty.';
COMMENT ON COLUMN nutrition_assessment.grade.overall_risk_level IS
    'Overall nutritional risk level incorporating all assessment factors: low, moderate, high, critical, or empty.';
COMMENT ON COLUMN nutrition_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN nutrition_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN nutrition_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN nutrition_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN nutrition_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN nutrition_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN nutrition_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
