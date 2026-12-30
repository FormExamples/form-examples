-- Clinical and completeness safety flags raised during Geriatric Depression Scale — Short Form (GDS-15) grading.

CREATE TABLE geriatric_depression_scale_15.gds15_depression_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    gds15_depression_grade_id UUID NOT NULL REFERENCES geriatric_depression_scale_15.gds15_depression_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('hopelessness-worthlessness', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_gds15_depression_grade_flag_gid ON geriatric_depression_scale_15.gds15_depression_grade_flag (gds15_depression_grade_id);

CREATE TRIGGER trg_gds15_depression_grade_flag_updated_at
    BEFORE UPDATE ON geriatric_depression_scale_15.gds15_depression_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION geriatric_depression_scale_15.set_updated_at();

COMMENT ON TABLE geriatric_depression_scale_15.gds15_depression_grade_flag IS 'Clinical and completeness safety flags raised during Geriatric Depression Scale — Short Form (GDS-15) grading.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.gds15_depression_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN geriatric_depression_scale_15.gds15_depression_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
