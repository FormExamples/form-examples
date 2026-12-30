-- Computed Morphine Milligram Equivalents (MME/day) Calculator grading result.

CREATE TABLE morphine_milligram_equivalents_calculator.morphine_mme_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    morphine_mme_calc_id UUID NOT NULL UNIQUE REFERENCES morphine_milligram_equivalents_calculator.morphine_mme_calc(id) ON DELETE CASCADE,

    score NUMERIC(8,1),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('lower-opioid-burden', 'elevated-risk-50-to-89', 'high-overdose-risk-90-plus', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_morphine_mme_calc_grade_updated_at
    BEFORE UPDATE ON morphine_milligram_equivalents_calculator.morphine_mme_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION morphine_milligram_equivalents_calculator.set_updated_at();

COMMENT ON TABLE morphine_milligram_equivalents_calculator.morphine_mme_calc_grade IS 'Computed Morphine Milligram Equivalents (MME/day) Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.morphine_mme_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.score IS 'Oral Morphine Milligram Equivalents per day (MME/day).';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.risk_band IS 'Opioid overdose risk band.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.recommended_action IS 'Recommended opioid safety action.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN morphine_milligram_equivalents_calculator.morphine_mme_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
