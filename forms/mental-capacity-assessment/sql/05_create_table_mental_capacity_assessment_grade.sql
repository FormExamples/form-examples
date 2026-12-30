-- Computed Mental Capacity Assessment (MCA 2005) grading result.

CREATE TABLE mental_capacity_assessment.mental_capacity_assessment_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    mental_capacity_assessment_id UUID NOT NULL UNIQUE REFERENCES mental_capacity_assessment.mental_capacity_assessment(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('has-capacity', 'lacks-capacity', 'defer-support-needed', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_mental_capacity_assessment_grade_updated_at
    BEFORE UPDATE ON mental_capacity_assessment.mental_capacity_assessment_grade
    FOR EACH ROW
    EXECUTE FUNCTION mental_capacity_assessment.set_updated_at();

COMMENT ON TABLE mental_capacity_assessment.mental_capacity_assessment_grade IS 'Computed Mental Capacity Assessment (MCA 2005) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.mental_capacity_assessment_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.score IS 'Number of impaired functional abilities (0-4).';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.risk_band IS 'Capacity determination outcome.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.recommended_action IS 'Recommended legal/clinical next step.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
