-- Audit trail of grading rules that fired during Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator computation.

CREATE TABLE fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    fena_feurea_calc_grade_id UUID NOT NULL REFERENCES fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('fena-feurea')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('pre-renal-azotaemia', 'indeterminate-aki', 'intrinsic-renal-atn', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_fena_feurea_calc_grade_rule_gid ON fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule (fena_feurea_calc_grade_id);

CREATE TRIGGER trg_fena_feurea_calc_grade_rule_updated_at
    BEFORE UPDATE ON fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION fractional_excretion_of_sodium_and_urea_calculator.set_updated_at();

COMMENT ON TABLE fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule IS 'Audit trail of every grading rule that fired during Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator computation.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.fena_feurea_calc_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN fractional_excretion_of_sodium_and_urea_calculator.fena_feurea_calc_grade_rule.description IS 'Human-readable description of why the rule fired.';
