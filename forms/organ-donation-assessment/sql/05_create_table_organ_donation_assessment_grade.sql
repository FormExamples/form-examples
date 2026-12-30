CREATE TABLE organ_donation_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES organ_donation_assessment.assessment(id) ON DELETE CASCADE,
    eligibility VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (eligibility IN ('suitable', 'conditionally-suitable', 'unsuitable', '')),
    overall_risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_risk_level IN ('low', 'moderate', 'high', 'critical', '')),
    donor_risk_index NUMERIC(4,2),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON organ_donation_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION organ_donation_assessment.set_updated_at();

COMMENT ON TABLE organ_donation_assessment.grade IS
    'Computed organ donation eligibility grading result. Eligibility: suitable, conditionally-suitable, unsuitable. Risk: low, moderate, high, critical. One-to-one child of assessment.';
COMMENT ON COLUMN organ_donation_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN organ_donation_assessment.grade.eligibility IS
    'Donor eligibility: suitable, conditionally-suitable, unsuitable, or empty.';
COMMENT ON COLUMN organ_donation_assessment.grade.overall_risk_level IS
    'Overall donor risk level: low, moderate, high, critical, or empty.';
COMMENT ON COLUMN organ_donation_assessment.grade.donor_risk_index IS
    'Optional externally supplied donor risk index. The example engines leave this field unset.';
COMMENT ON COLUMN organ_donation_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN organ_donation_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN organ_donation_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN organ_donation_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN organ_donation_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN organ_donation_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN organ_donation_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
