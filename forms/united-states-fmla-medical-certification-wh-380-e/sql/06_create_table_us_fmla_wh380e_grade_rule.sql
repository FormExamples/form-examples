-- Audit trail of grading rules that fired during United States FMLA Medical Certification (Form WH-380-E) computation.

CREATE TABLE united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    us_fmla_wh380e_grade_id UUID NOT NULL REFERENCES united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(30) NOT NULL CHECK (instrument IN ('fmla-wh380e')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(30) NOT NULL DEFAULT '' CHECK (band IN ('certified-serious-condition', 'not-qualifying-condition', 'incomplete-unsigned', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_us_fmla_wh380e_grade_rule_gid ON united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule (us_fmla_wh380e_grade_id);

CREATE TRIGGER trg_us_fmla_wh380e_grade_rule_updated_at
    BEFORE UPDATE ON united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION united_states_fmla_medical_certification_wh_380_e.set_updated_at();

COMMENT ON TABLE united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule IS 'Audit trail of every grading rule that fired during United States FMLA Medical Certification (Form WH-380-E) computation.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.us_fmla_wh380e_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e_grade_rule.description IS 'Human-readable description of why the rule fired.';
