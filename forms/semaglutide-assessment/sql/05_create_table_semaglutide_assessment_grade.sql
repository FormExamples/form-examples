CREATE TABLE semaglutide_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES semaglutide_assessment.assessment(id) ON DELETE CASCADE,
    eligibility_status VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (eligibility_status IN ('Eligible', 'Conditional', 'Ineligible', '')),
    absolute_contraindication_count INTEGER NOT NULL DEFAULT 0
        CHECK (absolute_contraindication_count >= 0),
    relative_contraindication_count INTEGER NOT NULL DEFAULT 0
        CHECK (relative_contraindication_count >= 0),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON semaglutide_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION semaglutide_assessment.set_updated_at();

COMMENT ON TABLE semaglutide_assessment.grade IS
    'Computed semaglutide eligibility grading result. One-to-one child of assessment.';
COMMENT ON COLUMN semaglutide_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN semaglutide_assessment.grade.eligibility_status IS
    'Eligibility classification: Eligible, Conditional, Ineligible, or empty string if not yet graded.';
COMMENT ON COLUMN semaglutide_assessment.grade.absolute_contraindication_count IS
    'Number of absolute contraindications identified.';
COMMENT ON COLUMN semaglutide_assessment.grade.relative_contraindication_count IS
    'Number of relative contraindications identified.';
COMMENT ON COLUMN semaglutide_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN semaglutide_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN semaglutide_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN semaglutide_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN semaglutide_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN semaglutide_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN semaglutide_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
