-- Main Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool record.

CREATE TABLE pressure_ulcer_staging_and_push_tool.pressure_ulcer_push (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES pressure_ulcer_staging_and_push_tool.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES pressure_ulcer_staging_and_push_tool.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('tissue-viability', 'inpatient-ward', 'community-nursing', '')),
    npiap_stage VARCHAR(20) NOT NULL DEFAULT '' CHECK (npiap_stage IN ('category-1', 'category-2', 'category-3', 'category-4', 'unstageable', 'dtpi', '')),
    length_x_width VARCHAR(5) NOT NULL DEFAULT '' CHECK (length_x_width IN ('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '')),
    exudate_amount VARCHAR(5) NOT NULL DEFAULT '' CHECK (exudate_amount IN ('0', '1', '2', '3', '')),
    tissue_type VARCHAR(5) NOT NULL DEFAULT '' CHECK (tissue_type IN ('0', '1', '2', '3', '4', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_pressure_ulcer_push_patient_id ON pressure_ulcer_staging_and_push_tool.pressure_ulcer_push (patient_id);
CREATE INDEX idx_pressure_ulcer_push_clinician_id ON pressure_ulcer_staging_and_push_tool.pressure_ulcer_push (clinician_id);

CREATE TRIGGER trg_pressure_ulcer_push_updated_at
    BEFORE UPDATE ON pressure_ulcer_staging_and_push_tool.pressure_ulcer_push
    FOR EACH ROW
    EXECUTE FUNCTION pressure_ulcer_staging_and_push_tool.set_updated_at();

COMMENT ON TABLE pressure_ulcer_staging_and_push_tool.pressure_ulcer_push IS 'NPIAP/EPUAP pressure injury staging and PUSH 3.0 healing score record.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.npiap_stage IS 'NPIAP/EPUAP pressure injury stage.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.length_x_width IS 'PUSH area score.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.exudate_amount IS 'PUSH exudate score.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.tissue_type IS 'PUSH tissue type score.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.pressure_ulcer_push.clinical_notes IS 'Wound care notes.';
