-- Computed HEART Score for Major Cardiac Events grading result.

CREATE TABLE heart_score_for_major_cardiac_events.heart_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    heart_score_id UUID NOT NULL UNIQUE REFERENCES heart_score_for_major_cardiac_events.heart_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(20) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk', 'moderate-risk', 'high-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_heart_score_grade_updated_at
    BEFORE UPDATE ON heart_score_for_major_cardiac_events.heart_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION heart_score_for_major_cardiac_events.set_updated_at();

COMMENT ON TABLE heart_score_for_major_cardiac_events.heart_score_grade IS 'Computed HEART Score for Major Cardiac Events grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.heart_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.score IS 'Total HEART score (0-10).';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.risk_band IS '6-week MACE risk band.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.recommended_action IS 'Recommended ED disposition.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
