-- Computed QTc Interval Calculator (Fridericia & Bazett) grading result.

CREATE TABLE qtc_interval_calculator.qtc_calculation_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    qtc_calculation_id UUID NOT NULL UNIQUE REFERENCES qtc_interval_calculator.qtc_calculation(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-qtc', 'prolonged-qtc', 'critical-tdp-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_qtc_calculation_grade_updated_at
    BEFORE UPDATE ON qtc_interval_calculator.qtc_calculation_grade
    FOR EACH ROW
    EXECUTE FUNCTION qtc_interval_calculator.set_updated_at();

COMMENT ON TABLE qtc_interval_calculator.qtc_calculation_grade IS 'Computed QTc Interval Calculator (Fridericia & Bazett) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.qtc_calculation_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.score IS 'Fridericia-corrected QTc interval (ms).';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.risk_band IS 'QTc prolongation risk band.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.recommended_action IS 'Recommended ECG safety action.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN qtc_interval_calculator.qtc_calculation_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
