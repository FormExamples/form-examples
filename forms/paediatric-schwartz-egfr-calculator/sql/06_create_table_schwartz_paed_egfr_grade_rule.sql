-- Audit trail of grading rules that fired during Paediatric eGFR Calculator (Bedside Schwartz Equation) computation.

CREATE TABLE paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    schwartz_paed_egfr_grade_id UUID NOT NULL REFERENCES paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('bedside-schwartz')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('kdigo-g1-normal-paediatric', 'kdigo-g2-mildly-decreased', 'kdigo-g3-moderate-ckd', 'kdigo-g4-g5-severe-ckd', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_schwartz_paed_egfr_grade_rule_gid ON paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule (schwartz_paed_egfr_grade_id);

CREATE TRIGGER trg_schwartz_paed_egfr_grade_rule_updated_at
    BEFORE UPDATE ON paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION paediatric_schwartz_egfr_calculator.set_updated_at();

COMMENT ON TABLE paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule IS 'Audit trail of every grading rule that fired during Paediatric eGFR Calculator (Bedside Schwartz Equation) computation.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.schwartz_paed_egfr_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN paediatric_schwartz_egfr_calculator.schwartz_paed_egfr_grade_rule.description IS 'Human-readable description of why the rule fired.';
