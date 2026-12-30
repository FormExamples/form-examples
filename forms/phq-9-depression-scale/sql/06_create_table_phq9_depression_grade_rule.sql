-- Audit trail of grading rules that fired during PHQ-9 Patient Health Questionnaire (Depression Severity) computation.

CREATE TABLE phq_9_depression_scale.phq9_depression_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    phq9_depression_grade_id UUID NOT NULL REFERENCES phq_9_depression_scale.phq9_depression_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('phq-9')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('minimal-depression', 'mild-depression', 'moderate-depression', 'moderately-severe-depression', 'severe-depression', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_phq9_depression_grade_rule_gid ON phq_9_depression_scale.phq9_depression_grade_rule (phq9_depression_grade_id);

CREATE TRIGGER trg_phq9_depression_grade_rule_updated_at
    BEFORE UPDATE ON phq_9_depression_scale.phq9_depression_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION phq_9_depression_scale.set_updated_at();

COMMENT ON TABLE phq_9_depression_scale.phq9_depression_grade_rule IS 'Audit trail of every grading rule that fired during PHQ-9 Patient Health Questionnaire (Depression Severity) computation.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.phq9_depression_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN phq_9_depression_scale.phq9_depression_grade_rule.description IS 'Human-readable description of why the rule fired.';
