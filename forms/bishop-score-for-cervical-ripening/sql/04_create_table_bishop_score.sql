-- Main Bishop Score for Cervical Ripening record.

CREATE TABLE bishop_score_for_cervical_ripening.bishop_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES bishop_score_for_cervical_ripening.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES bishop_score_for_cervical_ripening.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('labour-ward', 'antenatal-ward', 'maternity-triage', '')),
    dilation VARCHAR(5) NOT NULL DEFAULT '' CHECK (dilation IN ('0', '1', '2', '3', '')),
    effacement VARCHAR(5) NOT NULL DEFAULT '' CHECK (effacement IN ('0', '1', '2', '3', '')),
    station VARCHAR(5) NOT NULL DEFAULT '' CHECK (station IN ('0', '1', '2', '3', '')),
    consistency VARCHAR(5) NOT NULL DEFAULT '' CHECK (consistency IN ('0', '1', '2', '')),
    position VARCHAR(5) NOT NULL DEFAULT '' CHECK (position IN ('0', '1', '2', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_bishop_score_patient_id ON bishop_score_for_cervical_ripening.bishop_score (patient_id);
CREATE INDEX idx_bishop_score_clinician_id ON bishop_score_for_cervical_ripening.bishop_score (clinician_id);

CREATE TRIGGER trg_bishop_score_updated_at
    BEFORE UPDATE ON bishop_score_for_cervical_ripening.bishop_score
    FOR EACH ROW
    EXECUTE FUNCTION bishop_score_for_cervical_ripening.set_updated_at();

COMMENT ON TABLE bishop_score_for_cervical_ripening.bishop_score IS 'Bishop Score (0-13) pre-induction cervical assessment record.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.dilation IS 'Cervical dilation';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.effacement IS 'Cervical effacement';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.station IS 'Fetal station';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.consistency IS 'Cervical consistency';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.position IS 'Cervical position';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score.clinical_notes IS 'Clinical notes.';
