-- Computed Diabetes Annual Review grading result.

CREATE TABLE diabetes_annual_review.diabetes_annual_review_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    diabetes_annual_review_id UUID NOT NULL UNIQUE REFERENCES diabetes_annual_review.diabetes_annual_review(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('on-target', 'needs-intensification', 'high-risk-urgent-review', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_diabetes_annual_review_grade_updated_at
    BEFORE UPDATE ON diabetes_annual_review.diabetes_annual_review_grade
    FOR EACH ROW
    EXECUTE FUNCTION diabetes_annual_review.set_updated_at();

COMMENT ON TABLE diabetes_annual_review.diabetes_annual_review_grade IS 'Computed Diabetes Annual Review grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.diabetes_annual_review_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.score IS 'Composite review risk score (0-15).';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.risk_band IS 'Annual review stratification band.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.recommended_action IS 'Recommended clinical next step.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
