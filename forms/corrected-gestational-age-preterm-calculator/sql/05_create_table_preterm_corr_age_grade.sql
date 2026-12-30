-- Computed Preterm Infant Corrected Gestational Age Calculator grading result.

CREATE TABLE corrected_gestational_age_preterm_calculator.preterm_corr_age_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    preterm_corr_age_id UUID NOT NULL UNIQUE REFERENCES corrected_gestational_age_preterm_calculator.preterm_corr_age(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('term-no-adjustment-needed', 'moderate-late-preterm-adjust-to-1y', 'very-or-extremely-preterm-adjust-to-2y', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_preterm_corr_age_grade_updated_at
    BEFORE UPDATE ON corrected_gestational_age_preterm_calculator.preterm_corr_age_grade
    FOR EACH ROW
    EXECUTE FUNCTION corrected_gestational_age_preterm_calculator.set_updated_at();

COMMENT ON TABLE corrected_gestational_age_preterm_calculator.preterm_corr_age_grade IS 'Computed Preterm Infant Corrected Gestational Age Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.preterm_corr_age_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.score IS 'Corrected infant age (weeks).';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.risk_band IS 'Preterm correction tier.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.recommended_action IS 'Recommended growth/milestone guidance.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN corrected_gestational_age_preterm_calculator.preterm_corr_age_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
