-- Clinical and completeness safety flags raised during Mental Capacity Assessment (MCA 2005) grading.

CREATE TABLE mental_capacity_assessment.mental_capacity_assessment_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    mental_capacity_assessment_grade_id UUID NOT NULL REFERENCES mental_capacity_assessment.mental_capacity_assessment_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('support-principle-breach', 'best-interests-required', 'lpa-or-adrt-present', 'imca-referral-required', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_mental_capacity_assessment_grade_flag_gid ON mental_capacity_assessment.mental_capacity_assessment_grade_flag (mental_capacity_assessment_grade_id);

CREATE TRIGGER trg_mental_capacity_assessment_grade_flag_updated_at
    BEFORE UPDATE ON mental_capacity_assessment.mental_capacity_assessment_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION mental_capacity_assessment.set_updated_at();

COMMENT ON TABLE mental_capacity_assessment.mental_capacity_assessment_grade_flag IS 'Clinical and completeness safety flags raised during Mental Capacity Assessment (MCA 2005) grading.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.mental_capacity_assessment_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
