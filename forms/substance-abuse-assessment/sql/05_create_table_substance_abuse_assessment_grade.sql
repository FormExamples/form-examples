CREATE TABLE substance_abuse_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES substance_abuse_assessment.assessment(id) ON DELETE CASCADE,
    audit_score INTEGER
        CHECK (audit_score IS NULL OR (audit_score >= 0 AND audit_score <= 40)),
    audit_risk_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (audit_risk_category IN ('low-risk', 'hazardous', 'harmful', 'dependence-likely', '')),
    dast_score INTEGER
        CHECK (dast_score IS NULL OR (dast_score >= 0 AND dast_score <= 10)),
    dast_risk_category VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (dast_risk_category IN ('no-problems', 'low', 'moderate', 'substantial', 'severe', '')),
    overall_risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_risk_level IN ('low', 'moderate', 'high', 'critical', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON substance_abuse_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION substance_abuse_assessment.set_updated_at();

COMMENT ON TABLE substance_abuse_assessment.grade IS
    'Computed substance abuse grading result. AUDIT score 0-40, DAST-10 score 0-10, and combined risk level. One-to-one child of assessment.';
COMMENT ON COLUMN substance_abuse_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN substance_abuse_assessment.grade.audit_score IS
    'AUDIT total score (0-40).';
COMMENT ON COLUMN substance_abuse_assessment.grade.audit_risk_category IS
    'AUDIT risk category: low-risk, hazardous, harmful, dependence-likely, or empty.';
COMMENT ON COLUMN substance_abuse_assessment.grade.dast_score IS
    'DAST-10 total score (0-10).';
COMMENT ON COLUMN substance_abuse_assessment.grade.dast_risk_category IS
    'DAST risk category: no-problems, low, moderate, substantial, severe, or empty.';
COMMENT ON COLUMN substance_abuse_assessment.grade.overall_risk_level IS
    'Overall substance abuse risk level: low, moderate, high, critical, or empty.';
COMMENT ON COLUMN substance_abuse_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN substance_abuse_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN substance_abuse_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN substance_abuse_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN substance_abuse_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN substance_abuse_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN substance_abuse_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
