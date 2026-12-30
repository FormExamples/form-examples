-- Computed Modified Early Obstetric Warning Score (MEOWS) grading result.

CREATE TABLE modified_early_obstetric_warning_score.meows_assessment_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    meows_assessment_id UUID NOT NULL UNIQUE REFERENCES modified_early_obstetric_warning_score.meows_assessment(id) ON DELETE CASCADE,

    score INTEGER,
    red_triggers INTEGER NOT NULL DEFAULT 0,
    yellow_triggers INTEGER NOT NULL DEFAULT 0,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('routine', 'repeat-observations', 'urgent-review', 'emergency', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_meows_assessment_grade_updated_at
    BEFORE UPDATE ON modified_early_obstetric_warning_score.meows_assessment_grade
    FOR EACH ROW
    EXECUTE FUNCTION modified_early_obstetric_warning_score.set_updated_at();

COMMENT ON TABLE modified_early_obstetric_warning_score.meows_assessment_grade IS 'Computed Modified Early Obstetric Warning Score (MEOWS) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.meows_assessment_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.score IS 'Weighted trigger score (2 per RED + 1 per YELLOW).';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.red_triggers IS 'Number of RED physiological triggers.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.yellow_triggers IS 'Number of YELLOW physiological triggers.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.risk_band IS 'MEOWS escalation band.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.recommended_action IS 'Recommended escalation action.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN modified_early_obstetric_warning_score.meows_assessment_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
