-- Main FLACC Paediatric Pain Scale record.

CREATE TABLE flacc_paediatric_pain_scale.flacc_pain_scale (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES flacc_paediatric_pain_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES flacc_paediatric_pain_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatric-ward', 'paediatric-ed', 'pacu', 'picu', '')),
    face VARCHAR(5) NOT NULL DEFAULT '' CHECK (face IN ('0', '1', '2', '')),
    legs VARCHAR(5) NOT NULL DEFAULT '' CHECK (legs IN ('0', '1', '2', '')),
    activity VARCHAR(5) NOT NULL DEFAULT '' CHECK (activity IN ('0', '1', '2', '')),
    cry VARCHAR(5) NOT NULL DEFAULT '' CHECK (cry IN ('0', '1', '2', '')),
    consolability VARCHAR(5) NOT NULL DEFAULT '' CHECK (consolability IN ('0', '1', '2', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_flacc_pain_scale_patient_id ON flacc_paediatric_pain_scale.flacc_pain_scale (patient_id);
CREATE INDEX idx_flacc_pain_scale_clinician_id ON flacc_paediatric_pain_scale.flacc_pain_scale (clinician_id);

CREATE TRIGGER trg_flacc_pain_scale_updated_at
    BEFORE UPDATE ON flacc_paediatric_pain_scale.flacc_pain_scale
    FOR EACH ROW
    EXECUTE FUNCTION flacc_paediatric_pain_scale.set_updated_at();

COMMENT ON TABLE flacc_paediatric_pain_scale.flacc_pain_scale IS 'FLACC behavioural pain scale record.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.face IS 'F — Face';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.legs IS 'L — Legs';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.activity IS 'A — Activity';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.cry IS 'C — Cry';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.consolability IS 'C — Consolability';
COMMENT ON COLUMN flacc_paediatric_pain_scale.flacc_pain_scale.clinical_notes IS 'Clinical notes.';
