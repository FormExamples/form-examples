CREATE TABLE systematic_coronary_risk_evaluation_2_diabetes.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES systematic_coronary_risk_evaluation_2_diabetes.assessment(id) ON DELETE CASCADE,
    risk_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (risk_category IN ('low', 'moderate', 'high', 'veryHigh', '')),
    ten_year_risk_percent NUMERIC(4,1)
        CHECK (ten_year_risk_percent >= 0 AND ten_year_risk_percent <= 100),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON systematic_coronary_risk_evaluation_2_diabetes.grade
    FOR EACH ROW
    EXECUTE FUNCTION systematic_coronary_risk_evaluation_2_diabetes.set_updated_at();

COMMENT ON TABLE systematic_coronary_risk_evaluation_2_diabetes.grade IS
    'Computed SCORE2-Diabetes risk grading result. One-to-one child of assessment.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.risk_category IS
    'Overall risk classification: low, moderate, high, or veryHigh. Empty while an answer it needs is missing.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.ten_year_risk_percent IS
    'SCORE2-Diabetes 10-year risk of cardiovascular disease, as a percentage. Null while an answer it needs is missing, or where the score does not apply.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN systematic_coronary_risk_evaluation_2_diabetes.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
