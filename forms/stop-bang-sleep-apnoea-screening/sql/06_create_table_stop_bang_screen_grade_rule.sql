-- Audit trail of grading rules that fired during STOP-BANG Sleep Apnoea Screening Questionnaire computation.

CREATE TABLE stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    stop_bang_screen_grade_id UUID NOT NULL REFERENCES stop_bang_sleep_apnoea_screening.stop_bang_screen_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(30) NOT NULL CHECK (instrument IN ('stop-bang')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(30) NOT NULL DEFAULT '' CHECK (band IN ('low-risk-osa', 'intermediate-risk-osa', 'high-risk-osa', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_stop_bang_screen_grade_rule_gid ON stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule (stop_bang_screen_grade_id);

CREATE TRIGGER trg_stop_bang_screen_grade_rule_updated_at
    BEFORE UPDATE ON stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION stop_bang_sleep_apnoea_screening.set_updated_at();

COMMENT ON TABLE stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule IS 'Audit trail of every grading rule that fired during STOP-BANG Sleep Apnoea Screening Questionnaire computation.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.stop_bang_screen_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade_rule.description IS 'Human-readable description of why the rule fired.';
