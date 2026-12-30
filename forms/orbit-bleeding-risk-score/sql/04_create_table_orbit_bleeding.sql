-- Main ORBIT-AF Bleeding Risk Score record.

CREATE TABLE orbit_bleeding_risk_score.orbit_bleeding (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES orbit_bleeding_risk_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES orbit_bleeding_risk_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('cardiology', 'primary-care', 'acute-medicine', '')),
    older_age_75 VARCHAR(5) NOT NULL DEFAULT '' CHECK (older_age_75 IN ('yes', 'no', '')),
    reduced_hb_anaemia VARCHAR(5) NOT NULL DEFAULT '' CHECK (reduced_hb_anaemia IN ('yes', 'no', '')),
    bleeding_history VARCHAR(5) NOT NULL DEFAULT '' CHECK (bleeding_history IN ('yes', 'no', '')),
    insufficient_kidney VARCHAR(5) NOT NULL DEFAULT '' CHECK (insufficient_kidney IN ('yes', 'no', '')),
    antiplatelet_therapy VARCHAR(5) NOT NULL DEFAULT '' CHECK (antiplatelet_therapy IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_orbit_bleeding_patient_id ON orbit_bleeding_risk_score.orbit_bleeding (patient_id);
CREATE INDEX idx_orbit_bleeding_clinician_id ON orbit_bleeding_risk_score.orbit_bleeding (clinician_id);

CREATE TRIGGER trg_orbit_bleeding_updated_at
    BEFORE UPDATE ON orbit_bleeding_risk_score.orbit_bleeding
    FOR EACH ROW
    EXECUTE FUNCTION orbit_bleeding_risk_score.set_updated_at();

COMMENT ON TABLE orbit_bleeding_risk_score.orbit_bleeding IS 'ORBIT-AF atrial fibrillation bleeding-risk score record.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.older_age_75 IS 'Age 75 years or older.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.reduced_hb_anaemia IS 'Reduced Hb/Hct or history of anaemia.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.bleeding_history IS 'History of major bleeding.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.insufficient_kidney IS 'eGFR under 60 mL/min/1.73m2.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.antiplatelet_therapy IS 'Concomitant antiplatelet therapy.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding.clinical_notes IS 'Anticoagulation review notes.';
