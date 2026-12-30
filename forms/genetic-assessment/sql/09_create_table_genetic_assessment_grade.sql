CREATE TABLE genetic_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES genetic_assessment.assessment(id) ON DELETE CASCADE,
    risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (risk_level IN ('Low', 'Moderate', 'High', '')),
    total_risk_score INTEGER
        CHECK (total_risk_score >= 0),
    cancer_genetics_score INTEGER NOT NULL DEFAULT 0
        CHECK (cancer_genetics_score >= 0),
    cardiovascular_genetics_score INTEGER NOT NULL DEFAULT 0
        CHECK (cardiovascular_genetics_score >= 0),
    neurogenetics_score INTEGER NOT NULL DEFAULT 0
        CHECK (neurogenetics_score >= 0),
    reproductive_genetics_score INTEGER NOT NULL DEFAULT 0
        CHECK (reproductive_genetics_score >= 0),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON genetic_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION genetic_assessment.set_updated_at();

COMMENT ON TABLE genetic_assessment.grade IS
    'Computed genetic risk stratification result. 0-2 = Low, 3-5 = Moderate, 6+ = High. One-to-one child of assessment.';
COMMENT ON COLUMN genetic_assessment.grade.risk_level IS
    'Overall risk classification: Low, Moderate, or High. Empty while an answer it needs is missing.';
COMMENT ON COLUMN genetic_assessment.grade.total_risk_score IS
    'Total weighted risk score across all genetics domains (0-6+). Null while an answer it needs is missing.';
COMMENT ON COLUMN genetic_assessment.grade.cancer_genetics_score IS
    'Risk sub-score for cancer genetics domain.';
COMMENT ON COLUMN genetic_assessment.grade.cardiovascular_genetics_score IS
    'Risk sub-score for cardiovascular genetics domain.';
COMMENT ON COLUMN genetic_assessment.grade.neurogenetics_score IS
    'Risk sub-score for neurogenetics domain.';
COMMENT ON COLUMN genetic_assessment.grade.reproductive_genetics_score IS
    'Risk sub-score for reproductive genetics domain.';
COMMENT ON COLUMN genetic_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN genetic_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN genetic_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN genetic_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN genetic_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN genetic_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN genetic_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN genetic_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
