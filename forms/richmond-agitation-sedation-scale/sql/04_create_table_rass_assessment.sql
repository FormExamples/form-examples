-- Main Richmond Agitation-Sedation Scale (RASS) record.

CREATE TABLE richmond_agitation_sedation_scale.rass_assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES richmond_agitation_sedation_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES richmond_agitation_sedation_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'hdu', 'emergency', 'pacu', '')),
    rass_level VARCHAR(5) NOT NULL DEFAULT '' CHECK (rass_level IN ('4', '3', '2', '1', '0', '-1', '-2', '-3', '-4', '-5', '')),
    target_status VARCHAR(15) NOT NULL DEFAULT '' CHECK (target_status IN ('at-target', 'off-target', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_rass_assessment_patient_id ON richmond_agitation_sedation_scale.rass_assessment (patient_id);
CREATE INDEX idx_rass_assessment_clinician_id ON richmond_agitation_sedation_scale.rass_assessment (clinician_id);

CREATE TRIGGER trg_rass_assessment_updated_at
    BEFORE UPDATE ON richmond_agitation_sedation_scale.rass_assessment
    FOR EACH ROW
    EXECUTE FUNCTION richmond_agitation_sedation_scale.set_updated_at();

COMMENT ON TABLE richmond_agitation_sedation_scale.rass_assessment IS 'Richmond Agitation-Sedation Scale (RASS) bedside assessment record.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.rass_level IS 'Observed RASS level from -5 to +4.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.target_status IS 'Comparison with ordered sedation target.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment.clinical_notes IS 'Clinical notes.';
