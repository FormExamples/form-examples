-- Computed NHS National VTE Risk Assessment (NICE NG89) grading result.

CREATE TABLE nhs_vte_risk_assessment.nhs_vte_assess_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    nhs_vte_assess_id UUID NOT NULL UNIQUE REFERENCES nhs_vte_risk_assessment.nhs_vte_assess(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-vte-risk-no-prophylaxis', 'pharmacological-prophylaxis-indicated', 'mechanical-prophylaxis-bleeding-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_nhs_vte_assess_grade_updated_at
    BEFORE UPDATE ON nhs_vte_risk_assessment.nhs_vte_assess_grade
    FOR EACH ROW
    EXECUTE FUNCTION nhs_vte_risk_assessment.set_updated_at();

COMMENT ON TABLE nhs_vte_risk_assessment.nhs_vte_assess_grade IS 'Computed NHS National VTE Risk Assessment (NICE NG89) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.nhs_vte_assess_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.score IS 'Count of active VTE risk domains (0-3).';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.risk_band IS 'NHS VTE prophylaxis recommendation band.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.recommended_action IS 'Recommended NICE NG89 VTE prophylaxis plan.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
