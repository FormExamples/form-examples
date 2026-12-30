-- Clinical and completeness safety flags raised during Paediatric Weight-Based Dose & Liquid Volume Calculator grading.

CREATE TABLE paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    paed_weight_dose_grade_id UUID NOT NULL REFERENCES paediatric_weight_based_dose_calculator.paed_weight_dose_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('adult-max-dose-cap-applied', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_paed_weight_dose_grade_flag_gid ON paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag (paed_weight_dose_grade_id);

CREATE TRIGGER trg_paed_weight_dose_grade_flag_updated_at
    BEFORE UPDATE ON paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION paediatric_weight_based_dose_calculator.set_updated_at();

COMMENT ON TABLE paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag IS 'Clinical and completeness safety flags raised during Paediatric Weight-Based Dose & Liquid Volume Calculator grading.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.paed_weight_dose_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
