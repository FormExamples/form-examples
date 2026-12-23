CREATE TABLE anesthesiology_assessment.assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    patient_id UUID NOT NULL
        REFERENCES anesthesiology_assessment.patient(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'submitted', 'reviewed', 'urgent')),
    rcri_high_risk_surgery VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (rcri_high_risk_surgery IN ('yes', 'no', ''))
);

CREATE TRIGGER trigger_assessment_updated_at
    BEFORE UPDATE ON anesthesiology_assessment.assessment
    FOR EACH ROW
    EXECUTE FUNCTION anesthesiology_assessment.set_updated_at();

COMMENT ON TABLE anesthesiology_assessment.assessment IS 'Top-level assessment instance for anesthesiology-assessment. Parent entity for domain-specific sections and the grading result.';
COMMENT ON COLUMN anesthesiology_assessment.assessment.patient_id IS 'Foreign key to the patient who owns this assessment.';
COMMENT ON COLUMN anesthesiology_assessment.assessment.status IS 'Lifecycle status: draft, submitted, reviewed, or urgent.';
COMMENT ON COLUMN anesthesiology_assessment.assessment.rcri_high_risk_surgery IS
    'Revised Cardiac Risk Index: high-risk surgery, as confirmed by the clinician (yes, no, or empty string if unanswered).';

COMMENT ON COLUMN anesthesiology_assessment.assessment.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN anesthesiology_assessment.assessment.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN anesthesiology_assessment.assessment.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN anesthesiology_assessment.assessment.deleted_at IS
    'Timestamp when this row was deleted.';
