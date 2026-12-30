-- Computed FINDRISC Type 2 Diabetes Risk Score grading result.

CREATE TABLE findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    findrisc_diabetes_risk_id UUID NOT NULL UNIQUE REFERENCES findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk', 'slightly-elevated', 'moderate-risk', 'high-risk', 'very-high-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_findrisc_diabetes_risk_grade_updated_at
    BEFORE UPDATE ON findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade
    FOR EACH ROW
    EXECUTE FUNCTION findrisc_type_2_diabetes_risk_score.set_updated_at();

COMMENT ON TABLE findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade IS 'Computed FINDRISC Type 2 Diabetes Risk Score grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.findrisc_diabetes_risk_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.score IS 'Total FINDRISC score (0-26).';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.risk_band IS '10-year T2DM risk band.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.recommended_action IS 'Recommended prevention action.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN findrisc_type_2_diabetes_risk_score.findrisc_diabetes_risk_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
