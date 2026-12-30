-- Main United States ADA Workplace Accommodation Request record.

CREATE TABLE united_states_ada_workplace_accommodation_request.us_ada_accommodation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_states_ada_workplace_accommodation_request.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_states_ada_workplace_accommodation_request.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('human-resources', 'occupational-health', 'line-management', 'employee-portal', '')),
    functional_limitation TEXT NOT NULL DEFAULT '',
    requested_accommodation TEXT NOT NULL DEFAULT '',
    affects_essential_functions VARCHAR(5) NOT NULL DEFAULT '' CHECK (affects_essential_functions IN ('yes', 'no', '')),
    interactive_dialogue_held VARCHAR(5) NOT NULL DEFAULT '' CHECK (interactive_dialogue_held IN ('yes', 'no', '')),
    undue_hardship_claimed VARCHAR(5) NOT NULL DEFAULT '' CHECK (undue_hardship_claimed IN ('yes', 'no', '')),
    confidential_file_separated VARCHAR(5) NOT NULL DEFAULT '' CHECK (confidential_file_separated IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_us_ada_accommodation_patient_id ON united_states_ada_workplace_accommodation_request.us_ada_accommodation (patient_id);
CREATE INDEX idx_us_ada_accommodation_clinician_id ON united_states_ada_workplace_accommodation_request.us_ada_accommodation (clinician_id);

CREATE TRIGGER trg_us_ada_accommodation_updated_at
    BEFORE UPDATE ON united_states_ada_workplace_accommodation_request.us_ada_accommodation
    FOR EACH ROW
    EXECUTE FUNCTION united_states_ada_workplace_accommodation_request.set_updated_at();

COMMENT ON TABLE united_states_ada_workplace_accommodation_request.us_ada_accommodation IS 'US ADA Title I workplace reasonable accommodation request record.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.functional_limitation IS 'Work-related functional limitation.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.requested_accommodation IS 'Requested reasonable accommodation.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.affects_essential_functions IS 'Affects essential job functions.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.interactive_dialogue_held IS 'Interactive dialogue held.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.undue_hardship_claimed IS 'Undue hardship asserted.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.confidential_file_separated IS 'Medical records separated from personnel file.';
COMMENT ON COLUMN united_states_ada_workplace_accommodation_request.us_ada_accommodation.clinical_notes IS 'Review notes.';
