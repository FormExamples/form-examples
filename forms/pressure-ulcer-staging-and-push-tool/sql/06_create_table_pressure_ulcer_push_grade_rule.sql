-- Audit trail of grading rules that fired during Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool computation.

CREATE TABLE pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    pressure_ulcer_push_grade_id UUID NOT NULL REFERENCES pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('push-3-0')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('mild-or-healing-wound', 'moderate-wound-active-care', 'severe-complex-wound', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_pressure_ulcer_push_grade_rule_gid ON pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule (pressure_ulcer_push_grade_id);

CREATE TRIGGER trg_pressure_ulcer_push_grade_rule_updated_at
    BEFORE UPDATE ON pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION pressure_ulcer_staging_and_push_tool.set_updated_at();

COMMENT ON TABLE pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule IS 'Audit trail of every grading rule that fired during Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool computation.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.pressure_ulcer_push_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade_rule.description IS 'Human-readable description of why the rule fired.';
