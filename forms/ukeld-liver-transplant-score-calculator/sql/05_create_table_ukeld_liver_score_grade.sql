-- Computed UKELD — UK Model for End-Stage Liver Disease Calculator grading result.

CREATE TABLE ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ukeld_liver_score_id UUID NOT NULL UNIQUE REFERENCES ukeld_liver_transplant_score_calculator.ukeld_liver_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('below-listing-threshold', 'meets-nhsbt-listing-threshold', 'high-mortality-urgent-transplant', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ukeld_liver_score_grade_updated_at
    BEFORE UPDATE ON ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION ukeld_liver_transplant_score_calculator.set_updated_at();

COMMENT ON TABLE ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade IS 'Computed UKELD — UK Model for End-Stage Liver Disease Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.ukeld_liver_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.score IS 'NHSBT UKELD score.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.risk_band IS 'UKELD transplant eligibility band.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.recommended_action IS 'Recommended hepatology/transplant action.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ukeld_liver_transplant_score_calculator.ukeld_liver_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
