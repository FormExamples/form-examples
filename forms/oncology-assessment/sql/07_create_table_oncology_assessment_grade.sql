CREATE TABLE oncology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES oncology_assessment.assessment(id) ON DELETE CASCADE,
    ecog_score INTEGER
        CHECK (ecog_score >= 0 AND ecog_score <= 5),
    ecog_category VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (ecog_category IN ('fully-active', 'restricted', 'ambulatory', 'limited-self-care', 'completely-disabled', 'dead', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON oncology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION oncology_assessment.set_updated_at();

COMMENT ON TABLE oncology_assessment.grade IS
    'Computed ECOG Performance Status grading result for the oncology assessment. One-to-one child of assessment.';
COMMENT ON COLUMN oncology_assessment.grade.ecog_score IS
    'ECOG Performance Status score: 0 = Fully active, 1 = Restricted, 2 = Ambulatory, 3 = Limited self-care, 4 = Completely disabled, 5 = Dead. Null while an answer it needs is missing.';
COMMENT ON COLUMN oncology_assessment.grade.ecog_category IS
    'ECOG category label: fully-active, restricted, ambulatory, limited-self-care, completely-disabled, dead, or empty.';
COMMENT ON COLUMN oncology_assessment.grade.graded_at IS
    'Timestamp when the ECOG grading was computed.';

COMMENT ON COLUMN oncology_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN oncology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN oncology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN oncology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN oncology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN oncology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN oncology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
