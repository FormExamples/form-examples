-- Computed HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator grading result.

CREATE TABLE hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    hba1c_eag_calc_id UUID NOT NULL UNIQUE REFERENCES hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-glycaemia', 'non-diabetic-hyperglycaemia', 'diabetes-range', 'markedly-elevated-diabetes', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_hba1c_eag_calc_grade_updated_at
    BEFORE UPDATE ON hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION hba1c_to_estimated_average_glucose_calculator.set_updated_at();

COMMENT ON TABLE hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade IS 'Computed HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.hba1c_eag_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.score IS 'ADAG Estimated Average Glucose eAG (mmol/L).';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.risk_band IS 'Glycaemic diagnostic band.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.recommended_action IS 'Recommended diabetes follow-up.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN hba1c_to_estimated_average_glucose_calculator.hba1c_eag_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
