-- Computed WHO-5 Well-Being Index grading result.

CREATE TABLE who_5_well_being_index.who5_wellbeing_index_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    who5_wellbeing_index_id UUID NOT NULL UNIQUE REFERENCES who_5_well_being_index.who5_wellbeing_index(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('good-wellbeing', 'reduced-wellbeing-screen', 'likely-depression-screen', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_who5_wellbeing_index_grade_updated_at
    BEFORE UPDATE ON who_5_well_being_index.who5_wellbeing_index_grade
    FOR EACH ROW
    EXECUTE FUNCTION who_5_well_being_index.set_updated_at();

COMMENT ON TABLE who_5_well_being_index.who5_wellbeing_index_grade IS 'Computed WHO-5 Well-Being Index grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.who5_wellbeing_index_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.score IS 'WHO-5 percentage score (0-100, raw sum x 4).';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.risk_band IS 'Subjective wellbeing band.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.recommended_action IS 'Recommended wellbeing / mental-health follow-up.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
