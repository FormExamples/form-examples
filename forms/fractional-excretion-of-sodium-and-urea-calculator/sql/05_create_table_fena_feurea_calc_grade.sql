-- Computed Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator grading result.

CREATE TABLE fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    fena_feurea_calc_id UUID NOT NULL UNIQUE REFERENCES fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc(id) ON DELETE CASCADE,

    score NUMERIC(8,2),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('pre-renal-azotaemia', 'indeterminate-aki', 'intrinsic-renal-atn', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_fena_feurea_calc_grade_updated_at
    BEFORE UPDATE ON fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION fractional_excretion_of_sodium_and_urea_calculator.set_updated_at();

COMMENT ON TABLE fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade IS 'Computed Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.fena_feurea_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.score IS 'Active fractional excretion percentage (FENa or FEUrea %).';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.risk_band IS 'AKI pathophysiology band.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.recommended_action IS 'Recommended AKI diagnostic/management action.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
