CREATE TABLE kinesiology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES kinesiology_assessment.assessment(id) ON DELETE CASCADE,
    total_fms_score INTEGER
        CHECK (total_fms_score >= 0 AND total_fms_score <= 21),
    risk_category VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (risk_category IN ('low-risk', 'moderate-risk', 'at-risk', '')),
    asymmetry_count INTEGER NOT NULL DEFAULT 0
        CHECK (asymmetry_count >= 0),
    pain_count INTEGER NOT NULL DEFAULT 0
        CHECK (pain_count >= 0),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON kinesiology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION kinesiology_assessment.set_updated_at();

COMMENT ON TABLE kinesiology_assessment.grade IS
    'Computed FMS grading result for the kinesiology assessment. One-to-one child of assessment.';
COMMENT ON COLUMN kinesiology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN kinesiology_assessment.grade.total_fms_score IS
    'Total Functional Movement Screen score (0-21, sum of 7 movement test final scores). Null while an answer it needs is missing.';
COMMENT ON COLUMN kinesiology_assessment.grade.risk_category IS
    'FMS injury-risk category: low-risk (18-21), moderate-risk (15-17), or at-risk (0-14). Empty while an answer it needs is missing.';
COMMENT ON COLUMN kinesiology_assessment.grade.asymmetry_count IS
    'Number of bilateral tests showing left-right score asymmetry.';
COMMENT ON COLUMN kinesiology_assessment.grade.pain_count IS
    'Number of movement tests where pain was noted or clearing tests were positive.';
COMMENT ON COLUMN kinesiology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN kinesiology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN kinesiology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN kinesiology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN kinesiology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN kinesiology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN kinesiology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
