-- Computed Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator grading result.

CREATE TABLE ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ibw_adjbw_calc_id UUID NOT NULL UNIQUE REFERENCES ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('aligned-with-ibw', 'use-actual-body-weight-underweight', 'use-adjusted-body-weight', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ibw_adjbw_calc_grade_updated_at
    BEFORE UPDATE ON ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION ideal_and_adjusted_body_weight_calculator.set_updated_at();

COMMENT ON TABLE ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade IS 'Computed Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.ibw_adjbw_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.score IS 'Devine Ideal / Predicted Body Weight (kg).';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.risk_band IS 'Dosing weight selection band.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.recommended_action IS 'Recommended dosing/ventilation guidance.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
