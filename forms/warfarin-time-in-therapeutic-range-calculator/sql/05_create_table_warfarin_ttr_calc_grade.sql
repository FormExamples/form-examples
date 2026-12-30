-- Computed Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator grading result.

CREATE TABLE warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    warfarin_ttr_calc_id UUID NOT NULL UNIQUE REFERENCES warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('adequate-anticoagulation-control', 'poor-anticoagulation-control', 'critical-supratherapeutic-inr', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_warfarin_ttr_calc_grade_updated_at
    BEFORE UPDATE ON warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION warfarin_time_in_therapeutic_range_calculator.set_updated_at();

COMMENT ON TABLE warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade IS 'Computed Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.warfarin_ttr_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.score IS 'Time in Therapeutic Range TTR (%).';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.risk_band IS 'Anticoagulation quality band.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.recommended_action IS 'Recommended anticoagulation action.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN warfarin_time_in_therapeutic_range_calculator.warfarin_ttr_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
