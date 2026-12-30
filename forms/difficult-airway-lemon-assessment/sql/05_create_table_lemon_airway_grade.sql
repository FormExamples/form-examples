-- Computed LEMON & Mallampati Difficult Airway Assessment grading result.

CREATE TABLE difficult_airway_lemon_assessment.lemon_airway_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    lemon_airway_id UUID NOT NULL UNIQUE REFERENCES difficult_airway_lemon_assessment.lemon_airway(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-difficult-airway-risk', 'moderate-difficult-airway-risk', 'high-difficult-airway-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_lemon_airway_grade_updated_at
    BEFORE UPDATE ON difficult_airway_lemon_assessment.lemon_airway_grade
    FOR EACH ROW
    EXECUTE FUNCTION difficult_airway_lemon_assessment.set_updated_at();

COMMENT ON TABLE difficult_airway_lemon_assessment.lemon_airway_grade IS 'Computed LEMON & Mallampati Difficult Airway Assessment grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.lemon_airway_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.score IS 'Total LEMON difficult airway score (0-10).';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.risk_band IS 'Difficult airway risk band.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.recommended_action IS 'Recommended airway preparation.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
