-- Computed BASDAI — Bath Ankylosing Spondylitis Disease Activity Index grading result.

CREATE TABLE basdai_ankylosing_spondylitis_index.basdai_spa_index_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    basdai_spa_index_id UUID NOT NULL UNIQUE REFERENCES basdai_ankylosing_spondylitis_index.basdai_spa_index(id) ON DELETE CASCADE,

    score NUMERIC(4,2),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-disease-activity', 'active-disease-biologic-threshold', 'severe-disease-activity', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_basdai_spa_index_grade_updated_at
    BEFORE UPDATE ON basdai_ankylosing_spondylitis_index.basdai_spa_index_grade
    FOR EACH ROW
    EXECUTE FUNCTION basdai_ankylosing_spondylitis_index.set_updated_at();

COMMENT ON TABLE basdai_ankylosing_spondylitis_index.basdai_spa_index_grade IS 'Computed BASDAI — Bath Ankylosing Spondylitis Disease Activity Index grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.basdai_spa_index_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.score IS 'Computed BASDAI score (0.00-10.00).';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.risk_band IS 'Axial SpA disease activity band.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.recommended_action IS 'Recommended axial SpA action.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN basdai_ankylosing_spondylitis_index.basdai_spa_index_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
