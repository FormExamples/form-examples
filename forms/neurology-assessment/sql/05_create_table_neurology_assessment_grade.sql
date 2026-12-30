CREATE TABLE neurology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES neurology_assessment.assessment(id) ON DELETE CASCADE,
    nihss_total_score INTEGER
        CHECK (nihss_total_score >= 0 AND nihss_total_score <= 42),
    nihss_severity VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (nihss_severity IN ('No stroke symptoms', 'Minor stroke', 'Moderate stroke', 'Moderate to severe stroke', 'Severe stroke', '')),
    modified_rankin_score INTEGER
        CHECK (modified_rankin_score IS NULL OR (modified_rankin_score >= 0 AND modified_rankin_score <= 6)),
    barthel_index INTEGER
        CHECK (barthel_index IS NULL OR (barthel_index >= 0 AND barthel_index <= 100)),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON neurology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION neurology_assessment.set_updated_at();

COMMENT ON TABLE neurology_assessment.grade IS
    'Computed NIHSS grading result for the neurology assessment. One-to-one child of assessment.';
COMMENT ON COLUMN neurology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN neurology_assessment.grade.nihss_total_score IS
    'NIHSS total score (0-42). Null while an answer it needs is missing.';
COMMENT ON COLUMN neurology_assessment.grade.nihss_severity IS
    'NIHSS severity: No stroke symptoms (0), Minor stroke (1-4), Moderate stroke (5-15), Moderate to severe stroke (16-20), or Severe stroke (21-42). Empty while an answer it needs is missing.';
COMMENT ON COLUMN neurology_assessment.grade.modified_rankin_score IS
    'Modified Rankin Scale score (0-6) at time of grading.';
COMMENT ON COLUMN neurology_assessment.grade.barthel_index IS
    'Barthel Index (0-100) at time of grading.';
COMMENT ON COLUMN neurology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN neurology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN neurology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN neurology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN neurology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN neurology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN neurology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
