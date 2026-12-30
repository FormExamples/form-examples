CREATE TABLE autism_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES autism_assessment.assessment(id) ON DELETE CASCADE,
    aq10_score INTEGER
        CHECK (aq10_score >= 0 AND aq10_score <= 10),
    threshold_category VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (threshold_category IN ('below_threshold', 'referral_recommended', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON autism_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION autism_assessment.set_updated_at();

COMMENT ON TABLE autism_assessment.grade IS
    'Computed AQ-10 grading result. Score 0-5 is below threshold; score 6-10 indicates referral for diagnostic assessment is recommended. One-to-one child of assessment.';
COMMENT ON COLUMN autism_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN autism_assessment.grade.aq10_score IS
    'Total AQ-10 score, range 0 to 10. Null while an answer it needs is missing.';
COMMENT ON COLUMN autism_assessment.grade.threshold_category IS
    'Classification: below_threshold (0-5) or referral_recommended (6-10).';
COMMENT ON COLUMN autism_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN autism_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN autism_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN autism_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN autism_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN autism_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN autism_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
