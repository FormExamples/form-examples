-- Computed Creatinine Clearance Calculator (Cockcroft-Gault) grading result.

CREATE TABLE creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    cockcroft_gault_id UUID NOT NULL UNIQUE REFERENCES creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault(id) ON DELETE CASCADE,

    score NUMERIC(12,6),
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-or-mild', 'moderate-impairment', 'severe-impairment', 'kidney-failure', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_cockcroft_gault_grade_updated_at
    BEFORE UPDATE ON creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade
    FOR EACH ROW
    EXECUTE FUNCTION creatinine_clearance_cockcroft_gault_calculator.set_updated_at();

COMMENT ON TABLE creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade IS 'Computed Creatinine Clearance Calculator (Cockcroft-Gault) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.cockcroft_gault_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.score IS 'Estimated creatinine clearance (mL/min).';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.risk_band IS 'Renal dosing clearance band.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.recommended_action IS 'Recommended renal drug-dosing guidance.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN creatinine_clearance_cockcroft_gault_calculator.cockcroft_gault_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
