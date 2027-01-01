-- Computed Paediatric Weight-Based Dose & Liquid Volume Calculator grading result.

CREATE TABLE paediatric_weight_based_dose_calculator.paed_weight_dose_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    paed_weight_dose_id UUID NOT NULL UNIQUE REFERENCES paediatric_weight_based_dose_calculator.paed_weight_dose(id) ON DELETE CASCADE,

    score NUMERIC(8,3),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('weight-based-dose-ready', 'capped-at-adult-maximum', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_paed_weight_dose_grade_updated_at
    BEFORE UPDATE ON paediatric_weight_based_dose_calculator.paed_weight_dose_grade
    FOR EACH ROW
    EXECUTE FUNCTION paediatric_weight_based_dose_calculator.set_updated_at();

COMMENT ON TABLE paediatric_weight_based_dose_calculator.paed_weight_dose_grade IS 'Computed Paediatric Weight-Based Dose & Liquid Volume Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.paed_weight_dose_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.score IS 'Calculated single-dose oral liquid volume (mL).';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.risk_band IS 'Paediatric dosing ceiling status.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.recommended_action IS 'Recommended paediatric dosing instruction.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN paediatric_weight_based_dose_calculator.paed_weight_dose_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
