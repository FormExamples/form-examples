-- Computed LRINEC Score for Necrotizing Fasciitis grading result.

CREATE TABLE lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    lrinec_score_id UUID NOT NULL UNIQUE REFERENCES lrinec_score_for_necrotizing_fasciitis.lrinec_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-lrinec-does-not-exclude', 'intermediate-risk-surgical-review', 'high-risk-urgent-debridement', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_lrinec_score_grade_updated_at
    BEFORE UPDATE ON lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION lrinec_score_for_necrotizing_fasciitis.set_updated_at();

COMMENT ON TABLE lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade IS 'Computed LRINEC Score for Necrotizing Fasciitis grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.lrinec_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.score IS 'LRINEC total score (0-13).';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.risk_band IS 'LRINEC risk band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.recommended_action IS 'Recommended surgical/antimicrobial action.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
