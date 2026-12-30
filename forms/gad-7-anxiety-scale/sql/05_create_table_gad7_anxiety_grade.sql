-- Computed GAD-7 Generalized Anxiety Disorder Scale grading result.

CREATE TABLE gad_7_anxiety_scale.gad7_anxiety_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    gad7_anxiety_id UUID NOT NULL UNIQUE REFERENCES gad_7_anxiety_scale.gad7_anxiety(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('minimal-anxiety', 'mild-anxiety', 'moderate-anxiety', 'severe-anxiety', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_gad7_anxiety_grade_updated_at
    BEFORE UPDATE ON gad_7_anxiety_scale.gad7_anxiety_grade
    FOR EACH ROW
    EXECUTE FUNCTION gad_7_anxiety_scale.set_updated_at();

COMMENT ON TABLE gad_7_anxiety_scale.gad7_anxiety_grade IS 'Computed GAD-7 Generalized Anxiety Disorder Scale grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.gad7_anxiety_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.score IS 'Total GAD-7 score (0-21).';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.risk_band IS 'GAD-7 anxiety severity band.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.recommended_action IS 'Recommended stepped-care anxiety action.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN gad_7_anxiety_scale.gad7_anxiety_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
