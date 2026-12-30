-- Main Critical-Care Pain Observation Tool (CPOT) record.

CREATE TABLE critical_care_pain_observation_tool.cpot_pain_tool (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES critical_care_pain_observation_tool.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES critical_care_pain_observation_tool.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('icu', 'hdu', 'pacu', 'emergency-department', '')),
    facial_expression VARCHAR(5) NOT NULL DEFAULT '' CHECK (facial_expression IN ('0', '1', '2', '')),
    body_movements VARCHAR(5) NOT NULL DEFAULT '' CHECK (body_movements IN ('0', '1', '2', '')),
    muscle_tension VARCHAR(5) NOT NULL DEFAULT '' CHECK (muscle_tension IN ('0', '1', '2', '')),
    ventilator_or_vocalization VARCHAR(5) NOT NULL DEFAULT '' CHECK (ventilator_or_vocalization IN ('0', '1', '2', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_cpot_pain_tool_patient_id ON critical_care_pain_observation_tool.cpot_pain_tool (patient_id);
CREATE INDEX idx_cpot_pain_tool_clinician_id ON critical_care_pain_observation_tool.cpot_pain_tool (clinician_id);

CREATE TRIGGER trg_cpot_pain_tool_updated_at
    BEFORE UPDATE ON critical_care_pain_observation_tool.cpot_pain_tool
    FOR EACH ROW
    EXECUTE FUNCTION critical_care_pain_observation_tool.set_updated_at();

COMMENT ON TABLE critical_care_pain_observation_tool.cpot_pain_tool IS 'Critical-Care Pain Observation Tool (CPOT) ICU assessment record.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.facial_expression IS '1. Facial expression';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.body_movements IS '2. Body movements';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.muscle_tension IS '3. Muscle tension (passive flexion/extension of upper extremities)';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.ventilator_or_vocalization IS '4. Compliance with ventilator (intubated) OR vocalization (extubated)';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool.clinical_notes IS 'Clinical notes.';
