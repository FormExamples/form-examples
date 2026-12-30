-- Main BISAP Score for Acute Pancreatitis Mortality record.

CREATE TABLE bisap_score_for_pancreatitis_mortality.bisap_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES bisap_score_for_pancreatitis_mortality.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES bisap_score_for_pancreatitis_mortality.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency-department', 'surgical-assessment-unit', 'acute-medical-unit', 'icu', '')),
    bun_elevated VARCHAR(5) NOT NULL DEFAULT '' CHECK (bun_elevated IN ('yes', 'no', '')),
    impaired_mental_status VARCHAR(5) NOT NULL DEFAULT '' CHECK (impaired_mental_status IN ('yes', 'no', '')),
    sirs_criteria_met VARCHAR(5) NOT NULL DEFAULT '' CHECK (sirs_criteria_met IN ('yes', 'no', '')),
    age_over_60 VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_over_60 IN ('yes', 'no', '')),
    pleural_effusion VARCHAR(5) NOT NULL DEFAULT '' CHECK (pleural_effusion IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_bisap_score_patient_id ON bisap_score_for_pancreatitis_mortality.bisap_score (patient_id);
CREATE INDEX idx_bisap_score_clinician_id ON bisap_score_for_pancreatitis_mortality.bisap_score (clinician_id);

CREATE TRIGGER trg_bisap_score_updated_at
    BEFORE UPDATE ON bisap_score_for_pancreatitis_mortality.bisap_score
    FOR EACH ROW
    EXECUTE FUNCTION bisap_score_for_pancreatitis_mortality.set_updated_at();

COMMENT ON TABLE bisap_score_for_pancreatitis_mortality.bisap_score IS 'BISAP Score for acute pancreatitis severity and mortality record.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.bun_elevated IS 'BUN > 25 mg/dL / Urea > 8.9 mmol/L.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.impaired_mental_status IS 'Impaired mental status.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.sirs_criteria_met IS 'SIRS >= 2 criteria.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.age_over_60 IS 'Age > 60 years.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.pleural_effusion IS 'Pleural effusion on imaging.';
COMMENT ON COLUMN bisap_score_for_pancreatitis_mortality.bisap_score.clinical_notes IS 'Clinical notes.';
