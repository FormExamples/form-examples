-- Main Modified Aldrete Post-Anaesthesia Recovery Score record.

CREATE TABLE modified_aldrete_recovery_score.modified_aldrete (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES modified_aldrete_recovery_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES modified_aldrete_recovery_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('pacu', 'day-surgery', 'endoscopy-recovery', '')),
    activity VARCHAR(5) NOT NULL DEFAULT '' CHECK (activity IN ('0', '1', '2', '')),
    respiration VARCHAR(5) NOT NULL DEFAULT '' CHECK (respiration IN ('0', '1', '2', '')),
    circulation VARCHAR(5) NOT NULL DEFAULT '' CHECK (circulation IN ('0', '1', '2', '')),
    consciousness VARCHAR(5) NOT NULL DEFAULT '' CHECK (consciousness IN ('0', '1', '2', '')),
    oxygen_saturation VARCHAR(5) NOT NULL DEFAULT '' CHECK (oxygen_saturation IN ('0', '1', '2', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_modified_aldrete_patient_id ON modified_aldrete_recovery_score.modified_aldrete (patient_id);
CREATE INDEX idx_modified_aldrete_clinician_id ON modified_aldrete_recovery_score.modified_aldrete (clinician_id);

CREATE TRIGGER trg_modified_aldrete_updated_at
    BEFORE UPDATE ON modified_aldrete_recovery_score.modified_aldrete
    FOR EACH ROW
    EXECUTE FUNCTION modified_aldrete_recovery_score.set_updated_at();

COMMENT ON TABLE modified_aldrete_recovery_score.modified_aldrete IS 'Modified Aldrete PACU recovery score record.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.activity IS 'Aldrete Activity score (0-2).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.respiration IS 'Aldrete Respiration score (0-2).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.circulation IS 'Aldrete Circulation (Blood Pressure) score (0-2).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.consciousness IS 'Aldrete Consciousness score (0-2).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.oxygen_saturation IS 'Aldrete Oxygen Saturation (SpO₂) score (0-2).';
COMMENT ON COLUMN modified_aldrete_recovery_score.modified_aldrete.clinical_notes IS 'PACU recovery notes.';
