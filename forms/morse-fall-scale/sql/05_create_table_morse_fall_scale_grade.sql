-- Computed Morse Fall Scale (Inpatient Fall Risk) grading result.

CREATE TABLE morse_fall_scale.morse_fall_scale_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    morse_fall_scale_id UUID NOT NULL UNIQUE REFERENCES morse_fall_scale.morse_fall_scale(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-fall-risk', 'moderate-fall-risk', 'high-fall-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_morse_fall_scale_grade_updated_at
    BEFORE UPDATE ON morse_fall_scale.morse_fall_scale_grade
    FOR EACH ROW
    EXECUTE FUNCTION morse_fall_scale.set_updated_at();

COMMENT ON TABLE morse_fall_scale.morse_fall_scale_grade IS 'Computed Morse Fall Scale (Inpatient Fall Risk) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.morse_fall_scale_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.score IS 'Morse Fall Scale score (0-125).';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.risk_band IS 'Inpatient fall risk band.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.recommended_action IS 'Recommended fall-prevention bundle.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
