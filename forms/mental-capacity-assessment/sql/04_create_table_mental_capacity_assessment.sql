-- Main Mental Capacity Assessment (MCA 2005) record.

CREATE TABLE mental_capacity_assessment.mental_capacity_assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES mental_capacity_assessment.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES mental_capacity_assessment.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('acute-ward', 'outpatient', 'primary-care', 'community', 'emergency-department', '')),
    specific_decision TEXT NOT NULL DEFAULT '',
    practicable_steps_taken VARCHAR(5) NOT NULL DEFAULT '' CHECK (practicable_steps_taken IN ('yes', 'no', '')),
    can_understand VARCHAR(5) NOT NULL DEFAULT '' CHECK (can_understand IN ('yes', 'no', '')),
    can_retain VARCHAR(5) NOT NULL DEFAULT '' CHECK (can_retain IN ('yes', 'no', '')),
    can_use_or_weigh VARCHAR(5) NOT NULL DEFAULT '' CHECK (can_use_or_weigh IN ('yes', 'no', '')),
    can_communicate VARCHAR(5) NOT NULL DEFAULT '' CHECK (can_communicate IN ('yes', 'no', '')),
    impairment_present VARCHAR(5) NOT NULL DEFAULT '' CHECK (impairment_present IN ('yes', 'no', '')),
    causative_nexus VARCHAR(5) NOT NULL DEFAULT '' CHECK (causative_nexus IN ('yes', 'no', '')),
    best_interests_considered VARCHAR(5) NOT NULL DEFAULT '' CHECK (best_interests_considered IN ('yes', 'no', '')),
    valid_lpa_or_adrt VARCHAR(5) NOT NULL DEFAULT '' CHECK (valid_lpa_or_adrt IN ('yes', 'no', '')),
    imca_required VARCHAR(5) NOT NULL DEFAULT '' CHECK (imca_required IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_mental_capacity_assessment_patient_id ON mental_capacity_assessment.mental_capacity_assessment (patient_id);
CREATE INDEX idx_mental_capacity_assessment_clinician_id ON mental_capacity_assessment.mental_capacity_assessment (clinician_id);

CREATE TRIGGER trg_mental_capacity_assessment_updated_at
    BEFORE UPDATE ON mental_capacity_assessment.mental_capacity_assessment
    FOR EACH ROW
    EXECUTE FUNCTION mental_capacity_assessment.set_updated_at();

COMMENT ON TABLE mental_capacity_assessment.mental_capacity_assessment IS 'Mental Capacity Act 2005 decision-specific assessment record.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.patient_identifier IS 'Local person identifier.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.assessed_at IS 'Timestamp of assessment.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.care_setting IS 'Care setting.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.specific_decision IS 'Specific decision under consideration.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.practicable_steps_taken IS 'Whether practicable support steps were taken.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.can_understand IS 'Able to understand relevant information.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.can_retain IS 'Able to retain information.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.can_use_or_weigh IS 'Able to use or weigh information.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.can_communicate IS 'Able to communicate decision.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.impairment_present IS 'Impairment/disturbance of mind or brain present.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.causative_nexus IS 'Causative nexus established.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.best_interests_considered IS 'Best-interests checklist considered.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.valid_lpa_or_adrt IS 'Valid LPA or ADRT recorded.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.imca_required IS 'Whether IMCA referral is required.';
COMMENT ON COLUMN mental_capacity_assessment.mental_capacity_assessment.clinical_notes IS 'Supporting rationale.';
