-- Clinical and completeness safety flags raised during Canadian CT Head Rule grading.

CREATE TABLE canadian_ct_head_rule.canadian_ct_head_rule_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    canadian_ct_head_rule_grade_id UUID NOT NULL REFERENCES canadian_ct_head_rule.canadian_ct_head_rule_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('neurosurgical-high-risk', 'ct-head-indicated', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_canadian_ct_head_rule_grade_flag_gid ON canadian_ct_head_rule.canadian_ct_head_rule_grade_flag (canadian_ct_head_rule_grade_id);

CREATE TRIGGER trg_canadian_ct_head_rule_grade_flag_updated_at
    BEFORE UPDATE ON canadian_ct_head_rule.canadian_ct_head_rule_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION canadian_ct_head_rule.set_updated_at();

COMMENT ON TABLE canadian_ct_head_rule.canadian_ct_head_rule_grade_flag IS 'Clinical and completeness safety flags raised during Canadian CT Head Rule grading.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.canadian_ct_head_rule_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
