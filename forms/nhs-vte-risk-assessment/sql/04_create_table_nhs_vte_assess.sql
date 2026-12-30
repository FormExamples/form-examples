-- Main NHS National VTE Risk Assessment (NICE NG89) record.

CREATE TABLE nhs_vte_risk_assessment.nhs_vte_assess (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES nhs_vte_risk_assessment.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES nhs_vte_risk_assessment.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('acute-admission', 'orthopaedics', 'maternity', '')),
    reduced_mobility VARCHAR(5) NOT NULL DEFAULT '' CHECK (reduced_mobility IN ('yes', 'no', '')),
    major_surgery_or_trauma VARCHAR(5) NOT NULL DEFAULT '' CHECK (major_surgery_or_trauma IN ('yes', 'no', '')),
    patient_vte_risk_factors VARCHAR(5) NOT NULL DEFAULT '' CHECK (patient_vte_risk_factors IN ('yes', 'no', '')),
    active_bleeding_or_coagulopathy VARCHAR(5) NOT NULL DEFAULT '' CHECK (active_bleeding_or_coagulopathy IN ('yes', 'no', '')),
    neurosurgery_lumbar_or_stroke VARCHAR(5) NOT NULL DEFAULT '' CHECK (neurosurgery_lumbar_or_stroke IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_nhs_vte_assess_patient_id ON nhs_vte_risk_assessment.nhs_vte_assess (patient_id);
CREATE INDEX idx_nhs_vte_assess_clinician_id ON nhs_vte_risk_assessment.nhs_vte_assess (clinician_id);

CREATE TRIGGER trg_nhs_vte_assess_updated_at
    BEFORE UPDATE ON nhs_vte_risk_assessment.nhs_vte_assess
    FOR EACH ROW
    EXECUTE FUNCTION nhs_vte_risk_assessment.set_updated_at();

COMMENT ON TABLE nhs_vte_risk_assessment.nhs_vte_assess IS 'NHS National VTE risk and bleeding-balance admission assessment record.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.reduced_mobility IS 'Significantly reduced mobility.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.major_surgery_or_trauma IS 'Major surgery or trauma.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.patient_vte_risk_factors IS 'Patient-related VTE risk factors.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.active_bleeding_or_coagulopathy IS 'Active bleeding or coagulopathy.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.neurosurgery_lumbar_or_stroke IS 'Procedural or acute stroke bleeding risk.';
COMMENT ON COLUMN nhs_vte_risk_assessment.nhs_vte_assess.clinical_notes IS 'VTE prophylaxis decision notes.';
