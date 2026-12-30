-- Computed Modified Rankin Scale (mRS) for Neurologic Disability grading result.

CREATE TABLE modified_rankin_scale.modified_rankin_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    modified_rankin_id UUID NOT NULL UNIQUE REFERENCES modified_rankin_scale.modified_rankin(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('functional-independence', 'moderate-disability', 'severe-dependency', 'deceased', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_modified_rankin_grade_updated_at
    BEFORE UPDATE ON modified_rankin_scale.modified_rankin_grade
    FOR EACH ROW
    EXECUTE FUNCTION modified_rankin_scale.set_updated_at();

COMMENT ON TABLE modified_rankin_scale.modified_rankin_grade IS 'Computed Modified Rankin Scale (mRS) for Neurologic Disability grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.modified_rankin_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.score IS 'Modified Rankin Scale grade (0-6).';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.risk_band IS 'Functional outcome band.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.recommended_action IS 'Recommended rehabilitation/follow-up plan.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
