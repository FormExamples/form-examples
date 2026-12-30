-- Main Clinical Opiate Withdrawal Scale (COWS) record.

CREATE TABLE clinical_opiate_withdrawal_scale.cows_withdrawal_scale (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES clinical_opiate_withdrawal_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES clinical_opiate_withdrawal_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'acute-medical-unit', 'detox-unit', 'inpatient-ward', '')),
    resting_pulse VARCHAR(5) NOT NULL DEFAULT '' CHECK (resting_pulse IN ('0', '1', '2', '4', '')),
    sweating VARCHAR(5) NOT NULL DEFAULT '' CHECK (sweating IN ('0', '1', '2', '3', '4', '')),
    restlessness VARCHAR(5) NOT NULL DEFAULT '' CHECK (restlessness IN ('0', '1', '3', '5', '')),
    pupil_size VARCHAR(5) NOT NULL DEFAULT '' CHECK (pupil_size IN ('0', '1', '2', '5', '')),
    bone_joint_aches VARCHAR(5) NOT NULL DEFAULT '' CHECK (bone_joint_aches IN ('0', '1', '2', '4', '')),
    runny_nose_tearing VARCHAR(5) NOT NULL DEFAULT '' CHECK (runny_nose_tearing IN ('0', '1', '2', '4', '')),
    gi_upset VARCHAR(5) NOT NULL DEFAULT '' CHECK (gi_upset IN ('0', '1', '2', '3', '5', '')),
    tremor VARCHAR(5) NOT NULL DEFAULT '' CHECK (tremor IN ('0', '1', '2', '4', '')),
    yawning VARCHAR(5) NOT NULL DEFAULT '' CHECK (yawning IN ('0', '1', '2', '4', '')),
    anxiety_irritability VARCHAR(5) NOT NULL DEFAULT '' CHECK (anxiety_irritability IN ('0', '1', '2', '4', '')),
    gooseflesh_skin VARCHAR(5) NOT NULL DEFAULT '' CHECK (gooseflesh_skin IN ('0', '3', '5', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_cows_withdrawal_scale_patient_id ON clinical_opiate_withdrawal_scale.cows_withdrawal_scale (patient_id);
CREATE INDEX idx_cows_withdrawal_scale_clinician_id ON clinical_opiate_withdrawal_scale.cows_withdrawal_scale (clinician_id);

CREATE TRIGGER trg_cows_withdrawal_scale_updated_at
    BEFORE UPDATE ON clinical_opiate_withdrawal_scale.cows_withdrawal_scale
    FOR EACH ROW
    EXECUTE FUNCTION clinical_opiate_withdrawal_scale.set_updated_at();

COMMENT ON TABLE clinical_opiate_withdrawal_scale.cows_withdrawal_scale IS 'Clinical Opiate Withdrawal Scale (COWS) 11-item record.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.resting_pulse IS 'Resting pulse rate';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.sweating IS 'Sweating (past 30 min)';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.restlessness IS 'Restlessness';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.pupil_size IS 'Pupil size';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.bone_joint_aches IS 'Bone or joint aches';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.runny_nose_tearing IS 'Runny nose or tearing';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.gi_upset IS 'GI upset (past 30 min)';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.tremor IS 'Tremor (outstretched hands)';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.yawning IS 'Yawning during observation';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.anxiety_irritability IS 'Anxiety or irritability';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.gooseflesh_skin IS 'Gooseflesh skin (piloerection)';
COMMENT ON COLUMN clinical_opiate_withdrawal_scale.cows_withdrawal_scale.clinical_notes IS 'Clinical notes.';
