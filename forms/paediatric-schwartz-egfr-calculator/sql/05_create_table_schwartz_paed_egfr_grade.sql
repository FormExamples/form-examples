-- Computed Paediatric eGFR Calculator (Bedside Schwartz Equation) grading result.

CREATE TABLE paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    schwartz_paed_egfr_id UUID NOT NULL UNIQUE REFERENCES paediatric_schwartz_egfr_calculator.schwartz_paed_egfr(id) ON DELETE CASCADE,

    score NUMERIC(6,1),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('kdigo-g1-normal-paediatric', 'kdigo-g2-mildly-decreased', 'kdigo-g3-moderate-ckd', 'kdigo-g4-g5-severe-ckd', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_schwartz_paed_egfr_grade_updated_at
    BEFORE UPDATE ON paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade
    FOR EACH ROW
    EXECUTE FUNCTION paediatric_schwartz_egfr_calculator.set_updated_at();

COMMENT ON TABLE paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade IS 'Computed Paediatric eGFR Calculator (Bedside Schwartz Equation) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.schwartz_paed_egfr_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.score IS 'Bedside Schwartz eGFR (mL/min/1.73m2).';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.risk_band IS 'KDIGO paediatric GFR stage.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.recommended_action IS 'Recommended paediatric nephrology action.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
