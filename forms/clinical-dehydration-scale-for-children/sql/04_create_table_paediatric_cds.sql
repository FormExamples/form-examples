-- Main Clinical Dehydration Scale (CDS) for Children record.

CREATE TABLE clinical_dehydration_scale_for_children.paediatric_cds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES clinical_dehydration_scale_for_children.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES clinical_dehydration_scale_for_children.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatric-ed', 'paediatric-ward', 'primary-care', '')),
    general_appearance VARCHAR(5) NOT NULL DEFAULT '' CHECK (general_appearance IN ('0', '1', '2', '')),
    eyes VARCHAR(5) NOT NULL DEFAULT '' CHECK (eyes IN ('0', '1', '2', '')),
    mucous_membranes VARCHAR(5) NOT NULL DEFAULT '' CHECK (mucous_membranes IN ('0', '1', '2', '')),
    tears VARCHAR(5) NOT NULL DEFAULT '' CHECK (tears IN ('0', '1', '2', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_paediatric_cds_patient_id ON clinical_dehydration_scale_for_children.paediatric_cds (patient_id);
CREATE INDEX idx_paediatric_cds_clinician_id ON clinical_dehydration_scale_for_children.paediatric_cds (clinician_id);

CREATE TRIGGER trg_paediatric_cds_updated_at
    BEFORE UPDATE ON clinical_dehydration_scale_for_children.paediatric_cds
    FOR EACH ROW
    EXECUTE FUNCTION clinical_dehydration_scale_for_children.set_updated_at();

COMMENT ON TABLE clinical_dehydration_scale_for_children.paediatric_cds IS 'Paediatric Clinical Dehydration Scale (CDS) record.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.general_appearance IS 'General appearance score (0-2).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.eyes IS 'Eyes score (0-2).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.mucous_membranes IS 'Mucous membranes score (0-2).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.tears IS 'Tears score (0-2).';
COMMENT ON COLUMN clinical_dehydration_scale_for_children.paediatric_cds.clinical_notes IS 'Rehydration plan notes.';
