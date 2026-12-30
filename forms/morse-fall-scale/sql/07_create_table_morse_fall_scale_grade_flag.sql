-- Clinical and completeness safety flags raised during Morse Fall Scale (Inpatient Fall Risk) grading.

CREATE TABLE morse_fall_scale.morse_fall_scale_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    morse_fall_scale_grade_id UUID NOT NULL REFERENCES morse_fall_scale.morse_fall_scale_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('high-fall-bundle-required', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_morse_fall_scale_grade_flag_gid ON morse_fall_scale.morse_fall_scale_grade_flag (morse_fall_scale_grade_id);

CREATE TRIGGER trg_morse_fall_scale_grade_flag_updated_at
    BEFORE UPDATE ON morse_fall_scale.morse_fall_scale_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION morse_fall_scale.set_updated_at();

COMMENT ON TABLE morse_fall_scale.morse_fall_scale_grade_flag IS 'Clinical and completeness safety flags raised during Morse Fall Scale (Inpatient Fall Risk) grading.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.morse_fall_scale_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
