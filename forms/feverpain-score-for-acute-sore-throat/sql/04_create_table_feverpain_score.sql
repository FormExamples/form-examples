-- Main FeverPAIN Score for Acute Sore Throat record.

CREATE TABLE feverpain_score_for_acute_sore_throat.feverpain_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES feverpain_score_for_acute_sore_throat.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES feverpain_score_for_acute_sore_throat.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'community-pharmacy', 'urgent-care', 'emergency', '')),
    fever_past_24h VARCHAR(5) NOT NULL DEFAULT '' CHECK (fever_past_24h IN ('yes', 'no', '')),
    purulence VARCHAR(5) NOT NULL DEFAULT '' CHECK (purulence IN ('yes', 'no', '')),
    attend_rapidly VARCHAR(5) NOT NULL DEFAULT '' CHECK (attend_rapidly IN ('yes', 'no', '')),
    inflamed_tonsils VARCHAR(5) NOT NULL DEFAULT '' CHECK (inflamed_tonsils IN ('yes', 'no', '')),
    no_cough_or_coryza VARCHAR(5) NOT NULL DEFAULT '' CHECK (no_cough_or_coryza IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_feverpain_score_patient_id ON feverpain_score_for_acute_sore_throat.feverpain_score (patient_id);
CREATE INDEX idx_feverpain_score_clinician_id ON feverpain_score_for_acute_sore_throat.feverpain_score (clinician_id);

CREATE TRIGGER trg_feverpain_score_updated_at
    BEFORE UPDATE ON feverpain_score_for_acute_sore_throat.feverpain_score
    FOR EACH ROW
    EXECUTE FUNCTION feverpain_score_for_acute_sore_throat.set_updated_at();

COMMENT ON TABLE feverpain_score_for_acute_sore_throat.feverpain_score IS 'FeverPAIN acute sore throat clinical score record.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.fever_past_24h IS 'Fever in previous 24 hours.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.purulence IS 'Tonsillar purulence.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.attend_rapidly IS 'Attendance within 3 days of symptom onset.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.inflamed_tonsils IS 'Severely inflamed tonsils.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.no_cough_or_coryza IS 'Absence of cough or coryza.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score.clinical_notes IS 'Clinical notes.';
