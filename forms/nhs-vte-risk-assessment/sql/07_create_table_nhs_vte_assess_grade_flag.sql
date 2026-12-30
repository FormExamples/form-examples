-- Clinical and completeness safety flags raised during NHS National VTE Risk Assessment (NICE NG89) grading.

CREATE TABLE nhs_vte_risk_assessment.nhs_vte_assess_grade_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    nhs_vte_assess_grade_id UUID NOT NULL REFERENCES nhs_vte_risk_assessment.nhs_vte_assess_grade(id) ON DELETE CASCADE,

    flag_id VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT '' CHECK (category IN ('pharmacological-contraindication', 'vte-prophylaxis-prescribe', 'incomplete-assessment', 'other', '')),
    priority VARCHAR(15) NOT NULL DEFAULT '' CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_nhs_vte_assess_grade_flag_gid ON nhs_vte_risk_assessment.nhs_vte_assess_grade_flag (nhs_vte_assess_grade_id);

CREATE TRIGGER trg_nhs_vte_assess_grade_flag_updated_at
    BEFORE UPDATE ON nhs_vte_risk_assessment.nhs_vte_assess_grade_flag
    FOR EACH ROW
    EXECUTE FUNCTION nhs_vte_risk_assessment.set_updated_at();

COMMENT ON TABLE nhs_vte_risk_assessment.nhs_vte_assess_grade_flag IS 'Clinical and completeness safety flags raised during NHS National VTE Risk Assessment (NICE NG89) grading.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.nhs_vte_assess_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.flag_id IS 'Stable flag identifier.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.category IS 'Flag category slug.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.priority IS 'Flag priority level.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.description IS 'Human-readable description of the flagged issue.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade_flag.suggested_action IS 'Suggested clinical or administrative follow-up action.';
