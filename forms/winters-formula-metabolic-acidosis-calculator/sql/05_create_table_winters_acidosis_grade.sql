-- Computed Winter's Formula Calculator for Metabolic Acidosis grading result.

CREATE TABLE winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    winters_acidosis_id UUID NOT NULL UNIQUE REFERENCES winters_formula_metabolic_acidosis_calculator.winters_acidosis(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('appropriate-respiratory-compensation', 'concomitant-respiratory-alkalosis', 'concomitant-respiratory-acidosis', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_winters_acidosis_grade_updated_at
    BEFORE UPDATE ON winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade
    FOR EACH ROW
    EXECUTE FUNCTION winters_formula_metabolic_acidosis_calculator.set_updated_at();

COMMENT ON TABLE winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade IS 'Computed Winter''s Formula Calculator for Metabolic Acidosis grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.winters_acidosis_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.score IS 'Expected PaCO2 midpoint (mmHg).';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.risk_band IS 'Acid-base compensation band.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.recommended_action IS 'Recommended acid-base evaluation.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN winters_formula_metabolic_acidosis_calculator.winters_acidosis_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
