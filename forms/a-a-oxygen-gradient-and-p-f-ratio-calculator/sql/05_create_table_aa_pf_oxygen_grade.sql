-- Computed A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator grading result.

CREATE TABLE a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    aa_pf_oxygen_id UUID NOT NULL UNIQUE REFERENCES a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-oxygenation', 'mild-hypoxaemia-ards', 'moderate-hypoxaemia-ards', 'severe-hypoxaemia-ards', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_aa_pf_oxygen_grade_updated_at
    BEFORE UPDATE ON a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade
    FOR EACH ROW
    EXECUTE FUNCTION a_a_oxygen_gradient_and_p_f_ratio_calculator.set_updated_at();

COMMENT ON TABLE a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade IS 'Computed A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.aa_pf_oxygen_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.score IS 'PaO2/FiO2 (P/F) ratio (mmHg).';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.risk_band IS 'Oxygenation / ARDS severity band.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.recommended_action IS 'Recommended oxygenation management.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN a_a_oxygen_gradient_and_p_f_ratio_calculator.aa_pf_oxygen_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
