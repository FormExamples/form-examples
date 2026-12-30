CREATE TABLE urology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES urology_assessment.assessment(id) ON DELETE CASCADE,
    ipss_total_score INTEGER
        CHECK (ipss_total_score IS NULL OR (ipss_total_score >= 0 AND ipss_total_score <= 35)),
    ipss_qol_score INTEGER
        CHECK (ipss_qol_score IS NULL OR (ipss_qol_score >= 0 AND ipss_qol_score <= 6)),
    symptom_severity VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (symptom_severity IN ('mild', 'moderate', 'severe', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON urology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION urology_assessment.set_updated_at();

COMMENT ON TABLE urology_assessment.grade IS
    'Computed IPSS prostate symptom grading result. One-to-one child of assessment.';
COMMENT ON COLUMN urology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN urology_assessment.grade.ipss_total_score IS
    'IPSS total score (0-35); 0-7 mild, 8-19 moderate, 20-35 severe.';
COMMENT ON COLUMN urology_assessment.grade.ipss_qol_score IS
    'IPSS quality of life bother score (0-6).';
COMMENT ON COLUMN urology_assessment.grade.symptom_severity IS
    'Symptom severity category: mild (0-7), moderate (8-19), severe (20-35), or empty string if not yet graded.';
COMMENT ON COLUMN urology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN urology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN urology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN urology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN urology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN urology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN urology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
