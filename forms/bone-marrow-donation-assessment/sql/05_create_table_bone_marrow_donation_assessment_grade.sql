CREATE TABLE bone_marrow_donation_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES bone_marrow_donation_assessment.bone_marrow_donation_assessment(id) ON DELETE CASCADE,
    eligibility VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (eligibility IN ('suitable', 'conditionally-suitable', 'unsuitable', '')),
    overall_risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_risk_level IN ('low', 'moderate', 'high', 'critical', '')),
    hla_match_level VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (hla_match_level IN ('10-of-10', '9-of-10', '8-of-10', '7-of-10', 'haploidentical', '')),
    collection_method VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (collection_method IN ('pbsc', 'bone-marrow', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON bone_marrow_donation_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION bone_marrow_donation_assessment.set_updated_at();

COMMENT ON TABLE bone_marrow_donation_assessment.grade IS
    'Computed donor eligibility grading result. Eligibility (suitable/conditionally-suitable/unsuitable), risk level, HLA match, collection method. One-to-one child of assessment.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.eligibility IS
    'Donor eligibility decision: suitable, conditionally-suitable, unsuitable, or empty.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.overall_risk_level IS
    'Overall donor risk level: low, moderate, high, critical, or empty.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.hla_match_level IS
    'HLA match level: 10-of-10, 9-of-10, 8-of-10, 7-of-10, haploidentical, or empty.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.collection_method IS
    'Final collection method: pbsc, bone-marrow, or empty.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN bone_marrow_donation_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN bone_marrow_donation_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN bone_marrow_donation_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
