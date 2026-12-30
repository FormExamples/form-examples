-- Main Westley Croup Severity Score record.

CREATE TABLE westley_croup_score.westley_croup (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES westley_croup_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES westley_croup_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatric-ed', 'paediatric-ward', 'primary-care', '')),
    stridor VARCHAR(5) NOT NULL DEFAULT '' CHECK (stridor IN ('0', '1', '2', '')),
    retractions VARCHAR(5) NOT NULL DEFAULT '' CHECK (retractions IN ('0', '1', '2', '3', '')),
    air_entry VARCHAR(5) NOT NULL DEFAULT '' CHECK (air_entry IN ('0', '1', '2', '')),
    cyanosis VARCHAR(5) NOT NULL DEFAULT '' CHECK (cyanosis IN ('0', '4', '5', '')),
    consciousness VARCHAR(5) NOT NULL DEFAULT '' CHECK (consciousness IN ('0', '5', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_westley_croup_patient_id ON westley_croup_score.westley_croup (patient_id);
CREATE INDEX idx_westley_croup_clinician_id ON westley_croup_score.westley_croup (clinician_id);

CREATE TRIGGER trg_westley_croup_updated_at
    BEFORE UPDATE ON westley_croup_score.westley_croup
    FOR EACH ROW
    EXECUTE FUNCTION westley_croup_score.set_updated_at();

COMMENT ON TABLE westley_croup_score.westley_croup IS 'Westley Croup Severity Score paediatric assessment record.';
COMMENT ON COLUMN westley_croup_score.westley_croup.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN westley_croup_score.westley_croup.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN westley_croup_score.westley_croup.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN westley_croup_score.westley_croup.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN westley_croup_score.westley_croup.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN westley_croup_score.westley_croup.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN westley_croup_score.westley_croup.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN westley_croup_score.westley_croup.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN westley_croup_score.westley_croup.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN westley_croup_score.westley_croup.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN westley_croup_score.westley_croup.stridor IS 'Inspiratory stridor score.';
COMMENT ON COLUMN westley_croup_score.westley_croup.retractions IS 'Retractions score.';
COMMENT ON COLUMN westley_croup_score.westley_croup.air_entry IS 'Air entry score.';
COMMENT ON COLUMN westley_croup_score.westley_croup.cyanosis IS 'Cyanosis score.';
COMMENT ON COLUMN westley_croup_score.westley_croup.consciousness IS 'Level of consciousness score.';
COMMENT ON COLUMN westley_croup_score.westley_croup.clinical_notes IS 'Paediatric airway notes.';
