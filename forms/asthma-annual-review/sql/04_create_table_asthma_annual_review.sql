-- Main Asthma Annual Review record.

CREATE TABLE asthma_annual_review.asthma_annual_review (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES asthma_annual_review.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES asthma_annual_review.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'asthma-clinic', 'community', 'other', '')),
    rcp_difficulty_sleeping VARCHAR(5) NOT NULL DEFAULT '' CHECK (rcp_difficulty_sleeping IN ('yes', 'no', '')),
    rcp_daytime_symptoms VARCHAR(5) NOT NULL DEFAULT '' CHECK (rcp_daytime_symptoms IN ('yes', 'no', '')),
    rcp_activity_interference VARCHAR(5) NOT NULL DEFAULT '' CHECK (rcp_activity_interference IN ('yes', 'no', '')),
    saba_overuse VARCHAR(5) NOT NULL DEFAULT '' CHECK (saba_overuse IN ('yes', 'no', '')),
    oral_steroid_courses VARCHAR(15) NOT NULL DEFAULT '' CHECK (oral_steroid_courses IN ('none', 'one', 'two-or-more', '')),
    ed_or_hospital_admission VARCHAR(5) NOT NULL DEFAULT '' CHECK (ed_or_hospital_admission IN ('yes', 'no', '')),
    inhaler_technique_satisfactory VARCHAR(5) NOT NULL DEFAULT '' CHECK (inhaler_technique_satisfactory IN ('yes', 'no', '')),
    action_plan_current VARCHAR(5) NOT NULL DEFAULT '' CHECK (action_plan_current IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_asthma_annual_review_patient_id ON asthma_annual_review.asthma_annual_review (patient_id);
CREATE INDEX idx_asthma_annual_review_clinician_id ON asthma_annual_review.asthma_annual_review (clinician_id);

CREATE TRIGGER trg_asthma_annual_review_updated_at
    BEFORE UPDATE ON asthma_annual_review.asthma_annual_review
    FOR EACH ROW
    EXECUTE FUNCTION asthma_annual_review.set_updated_at();

COMMENT ON TABLE asthma_annual_review.asthma_annual_review IS 'Primary-care Asthma Annual Review record (RCP3Q, exacerbation risk, inhaler check, PAAP).';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.rcp_difficulty_sleeping IS 'RCP Q1 sleeping difficulty.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.rcp_daytime_symptoms IS 'RCP Q2 daytime symptoms.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.rcp_activity_interference IS 'RCP Q3 activity interference.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.saba_overuse IS 'SABA overuse >=3 canisters/year.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.oral_steroid_courses IS 'Oral steroid courses in past 12 months.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.ed_or_hospital_admission IS 'ED attendance or hospital admission in past 12 months.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.inhaler_technique_satisfactory IS 'Inhaler technique satisfactory.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.action_plan_current IS 'Written PAAP up to date.';
COMMENT ON COLUMN asthma_annual_review.asthma_annual_review.clinical_notes IS 'Clinical review notes.';
