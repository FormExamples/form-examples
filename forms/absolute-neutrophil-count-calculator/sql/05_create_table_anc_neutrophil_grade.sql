-- Computed Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator grading result.

CREATE TABLE absolute_neutrophil_count_calculator.anc_neutrophil_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    anc_neutrophil_id UUID NOT NULL UNIQUE REFERENCES absolute_neutrophil_count_calculator.anc_neutrophil(id) ON DELETE CASCADE,

    score NUMERIC(10,6),
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-anc', 'mild-neutropenia', 'moderate-neutropenia', 'severe-neutropenia', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_anc_neutrophil_grade_updated_at
    BEFORE UPDATE ON absolute_neutrophil_count_calculator.anc_neutrophil_grade
    FOR EACH ROW
    EXECUTE FUNCTION absolute_neutrophil_count_calculator.set_updated_at();

COMMENT ON TABLE absolute_neutrophil_count_calculator.anc_neutrophil_grade IS 'Computed Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.anc_neutrophil_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.score IS 'Absolute Neutrophil Count (10^9/L).';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.risk_band IS 'Neutropenia severity band.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.recommended_action IS 'Recommended neutropenia management.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN absolute_neutrophil_count_calculator.anc_neutrophil_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
