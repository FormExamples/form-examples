-- Main CIWA-Ar Alcohol Withdrawal Scale record.

CREATE TABLE ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES ciwa_ar_alcohol_withdrawal_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES ciwa_ar_alcohol_withdrawal_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('acute-medical-unit', 'emergency-department', 'inpatient-ward', 'detox-unit', '')),
    nausea_vomiting VARCHAR(5) NOT NULL DEFAULT '' CHECK (nausea_vomiting IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    tremor VARCHAR(5) NOT NULL DEFAULT '' CHECK (tremor IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    paroxysmal_sweats VARCHAR(5) NOT NULL DEFAULT '' CHECK (paroxysmal_sweats IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    anxiety VARCHAR(5) NOT NULL DEFAULT '' CHECK (anxiety IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    agitation VARCHAR(5) NOT NULL DEFAULT '' CHECK (agitation IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    tactile_disturbances VARCHAR(5) NOT NULL DEFAULT '' CHECK (tactile_disturbances IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    auditory_disturbances VARCHAR(5) NOT NULL DEFAULT '' CHECK (auditory_disturbances IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    visual_disturbances VARCHAR(5) NOT NULL DEFAULT '' CHECK (visual_disturbances IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    headache VARCHAR(5) NOT NULL DEFAULT '' CHECK (headache IN ('0', '1', '2', '3', '4', '5', '6', '7', '')),
    orientation VARCHAR(5) NOT NULL DEFAULT '' CHECK (orientation IN ('0', '1', '2', '3', '4', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ciwa_ar_scale_patient_id ON ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale (patient_id);
CREATE INDEX idx_ciwa_ar_scale_clinician_id ON ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale (clinician_id);

CREATE TRIGGER trg_ciwa_ar_scale_updated_at
    BEFORE UPDATE ON ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale
    FOR EACH ROW
    EXECUTE FUNCTION ciwa_ar_alcohol_withdrawal_scale.set_updated_at();

COMMENT ON TABLE ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale IS 'CIWA-Ar 10-item alcohol withdrawal assessment record.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.nausea_vomiting IS 'Nausea and vomiting (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.tremor IS 'Tremor (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.paroxysmal_sweats IS 'Paroxysmal sweats (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.anxiety IS 'Anxiety (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.agitation IS 'Agitation (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.tactile_disturbances IS 'Tactile disturbances (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.auditory_disturbances IS 'Auditory disturbances (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.visual_disturbances IS 'Visual disturbances (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.headache IS 'Headache / fullness in head (0–7)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.orientation IS 'Orientation and clouding of sensorium (0–4)';
COMMENT ON COLUMN ciwa_ar_alcohol_withdrawal_scale.ciwa_ar_scale.clinical_notes IS 'Clinical notes.';
