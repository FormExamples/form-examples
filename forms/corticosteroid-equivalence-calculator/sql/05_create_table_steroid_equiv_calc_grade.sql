-- Computed Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator grading result.

CREATE TABLE corticosteroid_equivalence_calculator.steroid_equiv_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    steroid_equiv_calc_id UUID NOT NULL UNIQUE REFERENCES corticosteroid_equivalence_calculator.steroid_equiv_calc(id) ON DELETE CASCADE,

    score NUMERIC(8,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('physiologic-or-low-dose', 'short-course-moderate-steroid', 'supraphysiologic-adrenal-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_steroid_equiv_calc_grade_updated_at
    BEFORE UPDATE ON corticosteroid_equivalence_calculator.steroid_equiv_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION corticosteroid_equivalence_calculator.set_updated_at();

COMMENT ON TABLE corticosteroid_equivalence_calculator.steroid_equiv_calc_grade IS 'Computed Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.steroid_equiv_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.score IS 'Prednisolone-equivalent daily dose (mg/day).';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.risk_band IS 'Steroid potency & adrenal risk band.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.recommended_action IS 'Recommended steroid safety guidance.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN corticosteroid_equivalence_calculator.steroid_equiv_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
