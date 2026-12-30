-- Main Modified Rankin Scale (mRS) for Neurologic Disability record.

CREATE TABLE modified_rankin_scale.modified_rankin (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES modified_rankin_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES modified_rankin_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('stroke-unit', 'neuro-rehab', 'outpatient', 'emergency', '')),
    mrs_grade VARCHAR(5) NOT NULL DEFAULT '' CHECK (mrs_grade IN ('0', '1', '2', '3', '4', '5', '6', '')),
    assessment_timepoint VARCHAR(20) NOT NULL DEFAULT '' CHECK (assessment_timepoint IN ('pre-morbid', 'discharge', '90-day-follow-up', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_modified_rankin_patient_id ON modified_rankin_scale.modified_rankin (patient_id);
CREATE INDEX idx_modified_rankin_clinician_id ON modified_rankin_scale.modified_rankin (clinician_id);

CREATE TRIGGER trg_modified_rankin_updated_at
    BEFORE UPDATE ON modified_rankin_scale.modified_rankin
    FOR EACH ROW
    EXECUTE FUNCTION modified_rankin_scale.set_updated_at();

COMMENT ON TABLE modified_rankin_scale.modified_rankin IS 'Modified Rankin Scale (mRS) neurologic disability record.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.mrs_grade IS 'Modified Rankin Scale grade (0-6).';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.assessment_timepoint IS 'Clinical assessment timepoint.';
COMMENT ON COLUMN modified_rankin_scale.modified_rankin.clinical_notes IS 'Stroke disability notes.';
