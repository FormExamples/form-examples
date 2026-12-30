-- Computed Asthma Annual Review grading result.

CREATE TABLE asthma_annual_review.asthma_annual_review_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    asthma_annual_review_id UUID NOT NULL UNIQUE REFERENCES asthma_annual_review.asthma_annual_review(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('well-controlled', 'partially-controlled', 'high-risk-uncontrolled', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_asthma_annual_review_grade_updated_at
    BEFORE UPDATE ON asthma_annual_review.asthma_annual_review_grade
    FOR EACH ROW
    EXECUTE FUNCTION asthma_annual_review.set_updated_at();

COMMENT ON TABLE asthma_annual_review.asthma_annual_review_grade IS 'Computed Asthma Annual Review grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.asthma_annual_review_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.score IS 'Asthma review composite risk score (0-13).';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.risk_band IS 'Control and risk band.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.recommended_action IS 'Recommended management action.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
