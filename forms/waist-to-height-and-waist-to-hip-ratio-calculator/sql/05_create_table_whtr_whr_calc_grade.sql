-- Computed Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator grading result.

CREATE TABLE waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    whtr_whr_calc_id UUID NOT NULL UNIQUE REFERENCES waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc(id) ON DELETE CASCADE,

    score NUMERIC(4,2),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('healthy-central-adiposity', 'increased-central-adiposity', 'high-central-adiposity', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_whtr_whr_calc_grade_updated_at
    BEFORE UPDATE ON waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION waist_to_height_and_waist_to_hip_ratio_calculator.set_updated_at();

COMMENT ON TABLE waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade IS 'Computed Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.whtr_whr_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.score IS 'Waist-to-Height Ratio (WHtR).';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.risk_band IS 'Central adiposity risk band.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.recommended_action IS 'Recommended preventive advice.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN waist_to_height_and_waist_to_hip_ratio_calculator.whtr_whr_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
