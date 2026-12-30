-- Main HEART Score for Major Cardiac Events record.

CREATE TABLE heart_score_for_major_cardiac_events.heart_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES heart_score_for_major_cardiac_events.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES heart_score_for_major_cardiac_events.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'acute-medical-unit', 'chest-pain-unit', 'other', '')),
    history VARCHAR(25) NOT NULL DEFAULT '' CHECK (history IN ('slightly-suspicious', 'moderately-suspicious', 'highly-suspicious', '')),
    ecg VARCHAR(30) NOT NULL DEFAULT '' CHECK (ecg IN ('normal', 'nonspecific-repolarisation', 'significant-st-deviation', '')),
    age_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (age_band IN ('under-45', '45-to-64', '65-or-older', '')),
    risk_factors VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_factors IN ('none', 'one-to-two', 'three-or-atherosclerosis', '')),
    troponin VARCHAR(25) NOT NULL DEFAULT '' CHECK (troponin IN ('normal', 'one-to-three-x-uln', 'over-three-x-uln', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_heart_score_patient_id ON heart_score_for_major_cardiac_events.heart_score (patient_id);
CREATE INDEX idx_heart_score_clinician_id ON heart_score_for_major_cardiac_events.heart_score (clinician_id);

CREATE TRIGGER trg_heart_score_updated_at
    BEFORE UPDATE ON heart_score_for_major_cardiac_events.heart_score
    FOR EACH ROW
    EXECUTE FUNCTION heart_score_for_major_cardiac_events.set_updated_at();

COMMENT ON TABLE heart_score_for_major_cardiac_events.heart_score IS 'HEART Score for Major Adverse Cardiac Events (MACE) assessment record.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.history IS 'HEART History domain.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.ecg IS 'HEART ECG domain.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.age_band IS 'HEART Age band.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.risk_factors IS 'HEART Risk factors domain.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.troponin IS 'HEART Troponin domain.';
COMMENT ON COLUMN heart_score_for_major_cardiac_events.heart_score.clinical_notes IS 'Clinical notes.';
