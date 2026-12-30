-- Main Morse Fall Scale (Inpatient Fall Risk) record.

CREATE TABLE morse_fall_scale.morse_fall_scale (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES morse_fall_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES morse_fall_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient-ward', 'geriatrics', 'emergency', '')),
    history_of_falling VARCHAR(5) NOT NULL DEFAULT '' CHECK (history_of_falling IN ('0', '25', '')),
    secondary_diagnosis VARCHAR(5) NOT NULL DEFAULT '' CHECK (secondary_diagnosis IN ('0', '15', '')),
    ambulatory_aid VARCHAR(5) NOT NULL DEFAULT '' CHECK (ambulatory_aid IN ('0', '15', '30', '')),
    iv_or_heparin_lock VARCHAR(5) NOT NULL DEFAULT '' CHECK (iv_or_heparin_lock IN ('0', '20', '')),
    gait VARCHAR(5) NOT NULL DEFAULT '' CHECK (gait IN ('0', '10', '20', '')),
    mental_status VARCHAR(5) NOT NULL DEFAULT '' CHECK (mental_status IN ('0', '15', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_morse_fall_scale_patient_id ON morse_fall_scale.morse_fall_scale (patient_id);
CREATE INDEX idx_morse_fall_scale_clinician_id ON morse_fall_scale.morse_fall_scale (clinician_id);

CREATE TRIGGER trg_morse_fall_scale_updated_at
    BEFORE UPDATE ON morse_fall_scale.morse_fall_scale
    FOR EACH ROW
    EXECUTE FUNCTION morse_fall_scale.set_updated_at();

COMMENT ON TABLE morse_fall_scale.morse_fall_scale IS 'Morse Fall Scale inpatient fall-risk assessment record.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.history_of_falling IS 'Fall history score.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.secondary_diagnosis IS 'Secondary diagnosis score.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.ambulatory_aid IS 'Ambulatory aid score.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.iv_or_heparin_lock IS 'IV/heparin lock score.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.gait IS 'Gait score.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.mental_status IS 'Mental status score.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale.clinical_notes IS 'Nursing fall-prevention notes.';
