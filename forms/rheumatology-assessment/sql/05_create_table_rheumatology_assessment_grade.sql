CREATE TABLE rheumatology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES rheumatology_assessment.assessment(id) ON DELETE CASCADE,
    das28_score NUMERIC(4,2)
        CHECK (das28_score IS NULL OR das28_score >= 0),
    das28_method VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (das28_method IN ('das28_esr', 'das28_crp', '')),
    disease_activity_level VARCHAR(20)
        CHECK (disease_activity_level IN ('remission', 'low', 'moderate', 'high', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON rheumatology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION rheumatology_assessment.set_updated_at();

COMMENT ON TABLE rheumatology_assessment.grade IS
    'Computed DAS28 disease activity grading result. One-to-one child of assessment.';
COMMENT ON COLUMN rheumatology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN rheumatology_assessment.grade.das28_score IS
    'DAS28 continuous score; <2.6 remission, 2.6-3.2 low, 3.2-5.1 moderate, >5.1 high.';
COMMENT ON COLUMN rheumatology_assessment.grade.das28_method IS
    'DAS28 calculation method used: das28_esr or das28_crp.';
COMMENT ON COLUMN rheumatology_assessment.grade.disease_activity_level IS
    'Disease activity category: remission, low, moderate, or high. Null while an answer it needs is missing.';
COMMENT ON COLUMN rheumatology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN rheumatology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN rheumatology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN rheumatology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN rheumatology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN rheumatology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN rheumatology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
