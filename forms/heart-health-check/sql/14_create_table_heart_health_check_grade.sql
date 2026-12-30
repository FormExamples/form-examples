CREATE TABLE heart_health_check.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES heart_health_check.assessment(id) ON DELETE CASCADE,
    risk_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (risk_category IN ('low', 'moderate', 'high', '')),
    ten_year_risk_percent NUMERIC(5, 1)
        CHECK (ten_year_risk_percent >= 0 AND ten_year_risk_percent <= 100),
    heart_age SMALLINT
        CHECK (heart_age IS NULL OR (heart_age >= 0 AND heart_age <= 150)),
    graded_at TIMESTAMPTZ,
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON heart_health_check.grade
    FOR EACH ROW
    EXECUTE FUNCTION heart_health_check.set_updated_at();

COMMENT ON TABLE heart_health_check.grade IS
    'Grading result summarizing 10-year CVD risk and heart age. One-to-one child of assessment.';
COMMENT ON COLUMN heart_health_check.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN heart_health_check.grade.risk_category IS
    'Risk classification: low, moderate, or high. Empty when the form gives none.';
COMMENT ON COLUMN heart_health_check.grade.ten_year_risk_percent IS
    'Estimated 10-year cardiovascular disease risk percentage. Null when the form gives none.';
COMMENT ON COLUMN heart_health_check.grade.heart_age IS
    'Estimated heart age in years.';
COMMENT ON COLUMN heart_health_check.grade.graded_at IS
    'Timestamp when the grading was last performed.';

COMMENT ON COLUMN heart_health_check.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN heart_health_check.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN heart_health_check.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN heart_health_check.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN heart_health_check.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN heart_health_check.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
