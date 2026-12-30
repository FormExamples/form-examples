-- Computed FLACC Paediatric Pain Scale grading result.

CREATE TABLE flacc_paediatric_pain_scale.flacc_pain_scale_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    flacc_pain_scale_id UUID NOT NULL UNIQUE REFERENCES flacc_paediatric_pain_scale.flacc_pain_scale(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('relaxed-comfortable', 'mild-discomfort', 'moderate-pain', 'severe-discomfort', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_flacc_pain_scale_grade_updated_at
    BEFORE UPDATE ON flacc_paediatric_pain_scale.flacc_pain_scale_grade
    FOR EACH ROW
    EXECUTE FUNCTION flacc_paediatric_pain_scale.set_updated_at();

COMMENT ON TABLE flacc_paediatric_pain_scale.flacc_pain_scale_grade IS 'Computed FLACC Paediatric Pain Scale grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.flacc_pain_scale_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.score IS 'Total FLACC pain score (0-10).';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.risk_band IS 'Pain severity band.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.recommended_action IS 'Recommended analgesia / comfort plan.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
