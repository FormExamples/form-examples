-- Computed Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool grading result.

CREATE TABLE pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    pressure_ulcer_push_id UUID NOT NULL UNIQUE REFERENCES pressure_ulcer_staging_and_push_tool.pressure_ulcer_push(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('mild-or-healing-wound', 'moderate-wound-active-care', 'severe-complex-wound', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_pressure_ulcer_push_grade_updated_at
    BEFORE UPDATE ON pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade
    FOR EACH ROW
    EXECUTE FUNCTION pressure_ulcer_staging_and_push_tool.set_updated_at();

COMMENT ON TABLE pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade IS 'Computed Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.pressure_ulcer_push_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.score IS 'PUSH 3.0 total score (0-17).';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.risk_band IS 'Wound severity band.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.recommended_action IS 'Recommended wound-care action.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
