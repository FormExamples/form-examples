-- Computed Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale grading result.

CREATE TABLE lawton_iadl_scale.lawton_iadl_scale_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    lawton_iadl_scale_id UUID NOT NULL UNIQUE REFERENCES lawton_iadl_scale.lawton_iadl_scale(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('high-function-independent', 'moderate-impairment', 'low-function-dependent', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_lawton_iadl_scale_grade_updated_at
    BEFORE UPDATE ON lawton_iadl_scale.lawton_iadl_scale_grade
    FOR EACH ROW
    EXECUTE FUNCTION lawton_iadl_scale.set_updated_at();

COMMENT ON TABLE lawton_iadl_scale.lawton_iadl_scale_grade IS 'Computed Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.lawton_iadl_scale_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.score IS 'Total Lawton IADL score (0-8).';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.risk_band IS 'Community independence band.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.recommended_action IS 'Recommended community-support plan.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
