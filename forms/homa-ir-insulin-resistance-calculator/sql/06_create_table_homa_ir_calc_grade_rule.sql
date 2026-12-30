-- Audit trail of grading rules that fired during HOMA-IR Insulin Resistance Calculator computation.

CREATE TABLE homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    homa_ir_calc_grade_id UUID NOT NULL REFERENCES homa_ir_insulin_resistance_calculator.homa_ir_calc_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('homa-ir')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('normal-insulin-sensitivity', 'early-insulin-resistance', 'significant-insulin-resistance', 'non-fasting-repeat-required', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_homa_ir_calc_grade_rule_gid ON homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule (homa_ir_calc_grade_id);

CREATE TRIGGER trg_homa_ir_calc_grade_rule_updated_at
    BEFORE UPDATE ON homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION homa_ir_insulin_resistance_calculator.set_updated_at();

COMMENT ON TABLE homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule IS 'Audit trail of every grading rule that fired during HOMA-IR Insulin Resistance Calculator computation.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.homa_ir_calc_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN homa_ir_insulin_resistance_calculator.homa_ir_calc_grade_rule.description IS 'Human-readable description of why the rule fired.';
