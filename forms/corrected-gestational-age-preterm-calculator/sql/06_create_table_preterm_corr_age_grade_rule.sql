-- Audit trail of grading rules that fired during Preterm Infant Corrected Gestational Age Calculator computation.

CREATE TABLE corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    preterm_corr_age_grade_id UUID NOT NULL REFERENCES corrected_gestational_age_preterm_calculator.preterm_corr_age_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('preterm-corrected-age')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('term-no-adjustment-needed', 'moderate-late-preterm-adjust-to-1y', 'very-or-extremely-preterm-adjust-to-2y', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_preterm_corr_age_grade_rule_gid ON corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule (preterm_corr_age_grade_id);

CREATE TRIGGER trg_preterm_corr_age_grade_rule_updated_at
    BEFORE UPDATE ON corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION corrected_gestational_age_preterm_calculator.set_updated_at();

COMMENT ON TABLE corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule IS 'Audit trail of every grading rule that fired during Preterm Infant Corrected Gestational Age Calculator computation.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.preterm_corr_age_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade_rule.description IS 'Human-readable description of why the rule fired.';
