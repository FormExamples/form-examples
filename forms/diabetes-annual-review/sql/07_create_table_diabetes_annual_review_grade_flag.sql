-- Clinical and completeness safety flags raised during Diabetes Annual Review grading.

CREATE TABLE diabetes_annual_review.diabetes_annual_review_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    diabetes_annual_review_grade_id UUID NOT NULL REFERENCES diabetes_annual_review.diabetes_annual_review_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('active-foot-disease', 'severe-hypoglycaemia', 'diabetic-kidney-disease', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_diabetes_annual_review_grade_flag_gid ON diabetes_annual_review.diabetes_annual_review_grade_flag (diabetes_annual_review_grade_id);

CREATE TRIGGER trg_diabetes_annual_review_grade_flag_updated_at
    BEFORE UPDATE ON diabetes_annual_review.diabetes_annual_review_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION diabetes_annual_review.set_updated_at();

COMMENT ON TABLE diabetes_annual_review.diabetes_annual_review_grade_flag IS 'Clinical and completeness safety flags raised during Diabetes Annual Review grading.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.diabetes_annual_review_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
