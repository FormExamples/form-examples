-- Clinical and completeness safety flags raised during Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator grading.

CREATE TABLE ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ibw_adjbw_calc_grade_id UUID NOT NULL REFERENCES ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('adjusted-weight-dosing', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_ibw_adjbw_calc_grade_flag_gid ON ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag (ibw_adjbw_calc_grade_id);

CREATE TRIGGER trg_ibw_adjbw_calc_grade_flag_updated_at
    BEFORE UPDATE ON ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION ideal_and_adjusted_body_weight_calculator.set_updated_at();

COMMENT ON TABLE ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag IS 'Clinical and completeness safety flags raised during Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator grading.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.ibw_adjbw_calc_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN ideal_and_adjusted_body_weight_calculator.ibw_adjbw_calc_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
