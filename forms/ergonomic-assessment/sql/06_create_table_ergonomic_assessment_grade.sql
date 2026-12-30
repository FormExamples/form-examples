CREATE TABLE ergonomic_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id           UUID NOT NULL UNIQUE REFERENCES ergonomic_assessment.assessment(id) ON DELETE CASCADE,
    -- Computed REBA score (1-15)
    reba_score              INTEGER CHECK (reba_score >= 1 AND reba_score <= 15),
    -- Risk level derived from REBA score
    risk_level              TEXT NOT NULL DEFAULT ''
                            CHECK (risk_level IN (
                                'Negligible risk', 'Low risk', 'Medium risk', 'High risk',
                                'Very high risk', ''
                            )),
    -- Optional clinician override
    reba_score_override     INTEGER CHECK (reba_score_override IS NULL OR (reba_score_override >= 1 AND reba_score_override <= 15)),
    override_reason         TEXT NOT NULL DEFAULT '',
    -- When the grading was computed
    graded_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- If override is set, a reason must be provided
    CONSTRAINT chk_override_reason CHECK (
        reba_score_override IS NULL OR override_reason != ''
    )
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON ergonomic_assessment.grade
    FOR EACH ROW EXECUTE FUNCTION ergonomic_assessment.set_updated_at();

COMMENT ON TABLE ergonomic_assessment.grade IS
    'Computed REBA grading result for an assessment. Includes optional clinician override.';
COMMENT ON COLUMN ergonomic_assessment.grade.reba_score IS
    'Computed REBA score (1-15) from REBA tables A, B and C. Null while an answer it needs is missing.';
COMMENT ON COLUMN ergonomic_assessment.grade.risk_level IS
    'Risk level derived from REBA score: Negligible, Low, Medium, High, or Very high risk. Empty while an answer it needs is missing.';
COMMENT ON COLUMN ergonomic_assessment.grade.reba_score_override IS
    'Clinician override of the computed REBA score. NULL if no override.';
COMMENT ON COLUMN ergonomic_assessment.grade.override_reason IS
    'Required reason text when reba_score_override is set.';
COMMENT ON COLUMN ergonomic_assessment.grade.graded_at IS
    'Timestamp when the REBA grading was computed.';

COMMENT ON COLUMN ergonomic_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN ergonomic_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ergonomic_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN ergonomic_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN ergonomic_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN ergonomic_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ergonomic_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
