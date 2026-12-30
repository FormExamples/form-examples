-- Computed LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) grading result.

CREATE TABLE friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ldl_cholesterol_id UUID NOT NULL UNIQUE REFERENCES friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol(id) ON DELETE CASCADE,

    score NUMERIC(5,2),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('optimal-or-near-optimal-ldl', 'elevated-ldl', 'very-high-ldl-fh-screen', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ldl_cholesterol_grade_updated_at
    BEFORE UPDATE ON friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade
    FOR EACH ROW
    EXECUTE FUNCTION friedewald_and_sampson_ldl_cholesterol_calculator.set_updated_at();

COMMENT ON TABLE friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade IS 'Computed LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.ldl_cholesterol_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.score IS 'Calculated LDL-C (mmol/L).';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.risk_band IS 'LDL-C risk band.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.recommended_action IS 'Recommended lipid management action.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN friedewald_and_sampson_ldl_cholesterol_calculator.ldl_cholesterol_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
