-- Computed Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator grading result.

CREATE TABLE basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    bmr_mifflin_tdee_id UUID NOT NULL UNIQUE REFERENCES basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-energy-requirement', 'standard-energy-requirement', 'high-energy-requirement', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_bmr_mifflin_tdee_grade_updated_at
    BEFORE UPDATE ON basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade
    FOR EACH ROW
    EXECUTE FUNCTION basal_metabolic_rate_mifflin_st_jeor_calculator.set_updated_at();

COMMENT ON TABLE basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade IS 'Computed Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.bmr_mifflin_tdee_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.score IS 'Total Daily Energy Expenditure TDEE (kcal/day).';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.risk_band IS 'Energy requirement band.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.recommended_action IS 'Recommended nutrition energy guidance.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN basal_metabolic_rate_mifflin_st_jeor_calculator.bmr_mifflin_tdee_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
