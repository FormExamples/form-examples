-- Computed APRI — AST-to-Platelet Ratio Index Calculator grading result.

CREATE TABLE apri_liver_fibrosis_score_calculator.apri_fibrosis_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    apri_fibrosis_id UUID NOT NULL UNIQUE REFERENCES apri_liver_fibrosis_score_calculator.apri_fibrosis(id) ON DELETE CASCADE,

    score NUMERIC(7,2),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-probability-fibrosis', 'indeterminate-fibrosis', 'significant-fibrosis-likely', 'high-probability-cirrhosis', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_apri_fibrosis_grade_updated_at
    BEFORE UPDATE ON apri_liver_fibrosis_score_calculator.apri_fibrosis_grade
    FOR EACH ROW
    EXECUTE FUNCTION apri_liver_fibrosis_score_calculator.set_updated_at();

COMMENT ON TABLE apri_liver_fibrosis_score_calculator.apri_fibrosis_grade IS 'Computed APRI — AST-to-Platelet Ratio Index Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.apri_fibrosis_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.score IS 'Calculated APRI score.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.risk_band IS 'Liver fibrosis risk band.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.recommended_action IS 'Recommended hepatology follow-up.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN apri_liver_fibrosis_score_calculator.apri_fibrosis_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
