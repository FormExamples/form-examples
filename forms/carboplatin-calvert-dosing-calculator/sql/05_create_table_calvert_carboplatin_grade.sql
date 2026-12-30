-- Computed Carboplatin Calvert Formula AUC Dosing Calculator grading result.

CREATE TABLE carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    calvert_carboplatin_id UUID NOT NULL UNIQUE REFERENCES carboplatin_calvert_dosing_calculator.calvert_carboplatin(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('standard-calvert-dose', 'capped-at-gfr-125-limit', 'severe-renal-hold-review', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_calvert_carboplatin_grade_updated_at
    BEFORE UPDATE ON carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade
    FOR EACH ROW
    EXECUTE FUNCTION carboplatin_calvert_dosing_calculator.set_updated_at();

COMMENT ON TABLE carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade IS 'Computed Carboplatin Calvert Formula AUC Dosing Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.calvert_carboplatin_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.score IS 'Calculated carboplatin total dose (mg).';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.risk_band IS 'Calvert SACT safety band.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.recommended_action IS 'Recommended SACT dosing safety action.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN carboplatin_calvert_dosing_calculator.calvert_carboplatin_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
