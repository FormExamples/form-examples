-- Main UK Deprivation of Liberty Safeguards (DoLS Form 1) Request record.

CREATE TABLE united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_deprivation_of_liberty_safeguards_request.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_deprivation_of_liberty_safeguards_request.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('acute-hospital', 'care-home', 'safeguarding-team', '')),
    lacks_capacity_for_care VARCHAR(5) NOT NULL DEFAULT '' CHECK (lacks_capacity_for_care IN ('yes', 'no', '')),
    continuous_supervision VARCHAR(5) NOT NULL DEFAULT '' CHECK (continuous_supervision IN ('yes', 'no', '')),
    not_free_to_leave VARCHAR(5) NOT NULL DEFAULT '' CHECK (not_free_to_leave IN ('yes', 'no', '')),
    already_deprived_urgent VARCHAR(5) NOT NULL DEFAULT '' CHECK (already_deprived_urgent IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_dols_request_patient_id ON united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request (patient_id);
CREATE INDEX idx_uk_dols_request_clinician_id ON united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request (clinician_id);

CREATE TRIGGER trg_uk_dols_request_updated_at
    BEFORE UPDATE ON united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_deprivation_of_liberty_safeguards_request.set_updated_at();

COMMENT ON TABLE united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request IS 'UK MCA 2005 Schedule A1 DoLS Form 1 authorization request record.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.lacks_capacity_for_care IS 'Lacks capacity for care/accommodation.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.continuous_supervision IS 'Continuous supervision and control.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.not_free_to_leave IS 'Not free to leave.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.already_deprived_urgent IS 'Deprivation already occurring (urgent).';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request.clinical_notes IS 'Managing Authority DoLS rationale.';
