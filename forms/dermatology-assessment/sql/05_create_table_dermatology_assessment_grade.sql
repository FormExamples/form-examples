CREATE TABLE dermatology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES dermatology_assessment.assessment(id) ON DELETE CASCADE,
    dlqi_score INTEGER
        CHECK (dlqi_score >= 0 AND dlqi_score <= 30),
    impact_level VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (impact_level IN ('no_effect', 'small', 'moderate', 'very_large', 'extremely_large', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON dermatology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION dermatology_assessment.set_updated_at();

COMMENT ON TABLE dermatology_assessment.grade IS
    'Computed DLQI grading result for dermatology assessment. One-to-one child of assessment.';
COMMENT ON COLUMN dermatology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN dermatology_assessment.grade.dlqi_score IS
    'Total DLQI score (0-30). Null while an answer it needs is missing.';
COMMENT ON COLUMN dermatology_assessment.grade.impact_level IS
    'DLQI impact classification: no_effect (0-1), small (2-5), moderate (6-10), very_large (11-20), extremely_large (21-30). Empty while an answer it needs is missing.';
COMMENT ON COLUMN dermatology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN dermatology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN dermatology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN dermatology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN dermatology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN dermatology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN dermatology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
