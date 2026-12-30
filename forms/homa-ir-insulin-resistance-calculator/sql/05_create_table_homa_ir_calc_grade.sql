-- Computed HOMA-IR Insulin Resistance Calculator grading result.

CREATE TABLE homa_ir_insulin_resistance_calculator.homa_ir_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    homa_ir_calc_id UUID NOT NULL UNIQUE REFERENCES homa_ir_insulin_resistance_calculator.homa_ir_calc(id) ON DELETE CASCADE,

    score NUMERIC(7,2),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-insulin-sensitivity', 'early-insulin-resistance', 'significant-insulin-resistance', 'non-fasting-repeat-required', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_homa_ir_calc_grade_updated_at
    BEFORE UPDATE ON homa_ir_insulin_resistance_calculator.homa_ir_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION homa_ir_insulin_resistance_calculator.set_updated_at();

COMMENT ON TABLE homa_ir_insulin_resistance_calculator.homa_ir_calc_grade IS 'Computed HOMA-IR Insulin Resistance Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.homa_ir_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.score IS 'Computed HOMA-IR index.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.risk_band IS 'Insulin resistance band.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.recommended_action IS 'Recommended metabolic management.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
