-- Main Diabetes Annual Review record.

CREATE TABLE diabetes_annual_review.diabetes_annual_review (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES diabetes_annual_review.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES diabetes_annual_review.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'diabetes-clinic', 'community', 'other', '')),
    hba1c_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (hba1c_band IN ('at-target', '59-75', 'over-75', '')),
    severe_hypoglycaemia VARCHAR(5) NOT NULL DEFAULT '' CHECK (severe_hypoglycaemia IN ('yes', 'no', '')),
    bp_controlled VARCHAR(5) NOT NULL DEFAULT '' CHECK (bp_controlled IN ('yes', 'no', '')),
    albuminuria_present VARCHAR(5) NOT NULL DEFAULT '' CHECK (albuminuria_present IN ('yes', 'no', '')),
    foot_risk_status VARCHAR(20) NOT NULL DEFAULT '' CHECK (foot_risk_status IN ('low', 'high-moderate', 'active-ulcer', '')),
    retinal_screening_current VARCHAR(5) NOT NULL DEFAULT '' CHECK (retinal_screening_current IN ('yes', 'no', '')),
    lipids_and_statin_reviewed VARCHAR(5) NOT NULL DEFAULT '' CHECK (lipids_and_statin_reviewed IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_diabetes_annual_review_patient_id ON diabetes_annual_review.diabetes_annual_review (patient_id);
CREATE INDEX idx_diabetes_annual_review_clinician_id ON diabetes_annual_review.diabetes_annual_review (clinician_id);

CREATE TRIGGER trg_diabetes_annual_review_updated_at
    BEFORE UPDATE ON diabetes_annual_review.diabetes_annual_review
    FOR EACH ROW
    EXECUTE FUNCTION diabetes_annual_review.set_updated_at();

COMMENT ON TABLE diabetes_annual_review.diabetes_annual_review IS 'Primary-care Diabetes Annual Review record.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.hba1c_band IS 'Latest HbA1c band.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.severe_hypoglycaemia IS 'Severe hypoglycaemia or impaired awareness.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.bp_controlled IS 'BP at target.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.albuminuria_present IS 'Elevated uACR or eGFR decline.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.foot_risk_status IS 'Diabetic foot risk category.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.retinal_screening_current IS 'Retinal screening up to date.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.lipids_and_statin_reviewed IS 'Lipids and cardiovascular therapy reviewed.';
COMMENT ON COLUMN diabetes_annual_review.diabetes_annual_review.clinical_notes IS 'Clinical review notes.';
