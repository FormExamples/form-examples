-- Computed Westley Croup Severity Score grading result.

CREATE TABLE westley_croup_score.westley_croup_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    westley_croup_id UUID NOT NULL UNIQUE REFERENCES westley_croup_score.westley_croup(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('mild-croup', 'moderate-croup', 'severe-croup', 'impending-respiratory-failure', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_westley_croup_grade_updated_at
    BEFORE UPDATE ON westley_croup_score.westley_croup_grade
    FOR EACH ROW
    EXECUTE FUNCTION westley_croup_score.set_updated_at();

COMMENT ON TABLE westley_croup_score.westley_croup_grade IS 'Computed Westley Croup Severity Score grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.westley_croup_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.score IS 'Westley Croup score (0-17).';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.risk_band IS 'Croup severity band.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.recommended_action IS 'Recommended croup therapy.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN westley_croup_score.westley_croup_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
