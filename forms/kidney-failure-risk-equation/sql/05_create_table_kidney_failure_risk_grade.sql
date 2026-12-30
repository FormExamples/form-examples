-- Computed Kidney Failure Risk Equation (KFRE 4-Variable) grading result.

CREATE TABLE kidney_failure_risk_equation.kidney_failure_risk_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    kidney_failure_risk_id UUID NOT NULL UNIQUE REFERENCES kidney_failure_risk_equation.kidney_failure_risk(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    two_year_risk_pct NUMERIC(5,1),
    risk_band VARCHAR(20) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk', 'moderate-risk', 'high-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_kidney_failure_risk_grade_updated_at
    BEFORE UPDATE ON kidney_failure_risk_equation.kidney_failure_risk_grade
    FOR EACH ROW
    EXECUTE FUNCTION kidney_failure_risk_equation.set_updated_at();

COMMENT ON TABLE kidney_failure_risk_equation.kidney_failure_risk_grade IS 'Computed Kidney Failure Risk Equation (KFRE 4-Variable) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.kidney_failure_risk_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.score IS 'Predicted 5-year kidney failure risk (%).';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.two_year_risk_pct IS 'Predicted 2-year kidney failure risk (%).';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.risk_band IS '5-year KFRE risk band.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.recommended_action IS 'Recommended CKD / nephrology pathway.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN kidney_failure_risk_equation.kidney_failure_risk_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
