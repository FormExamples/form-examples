-- Computed STOP-BANG Sleep Apnoea Screening Questionnaire grading result.

CREATE TABLE stop_bang_sleep_apnoea_screening.stop_bang_screen_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    stop_bang_screen_id UUID NOT NULL UNIQUE REFERENCES stop_bang_sleep_apnoea_screening.stop_bang_screen(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk-osa', 'intermediate-risk-osa', 'high-risk-osa', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_stop_bang_screen_grade_updated_at
    BEFORE UPDATE ON stop_bang_sleep_apnoea_screening.stop_bang_screen_grade
    FOR EACH ROW
    EXECUTE FUNCTION stop_bang_sleep_apnoea_screening.set_updated_at();

COMMENT ON TABLE stop_bang_sleep_apnoea_screening.stop_bang_screen_grade IS 'Computed STOP-BANG Sleep Apnoea Screening Questionnaire grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.stop_bang_screen_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.score IS 'Total STOP-BANG score (0-8).';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.risk_band IS 'OSA screening risk band.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.recommended_action IS 'Recommended OSA management action.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN stop_bang_sleep_apnoea_screening.stop_bang_screen_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
