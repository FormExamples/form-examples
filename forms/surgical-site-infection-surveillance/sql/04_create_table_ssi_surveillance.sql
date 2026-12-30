-- Main Surgical Site Infection (SSI) Surveillance Form record.

CREATE TABLE surgical_site_infection_surveillance.ssi_surveillance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES surgical_site_infection_surveillance.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES surgical_site_infection_surveillance.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('infection-control', 'surgical-ward', 'outpatient', '')),
    purulent_drainage VARCHAR(5) NOT NULL DEFAULT '' CHECK (purulent_drainage IN ('yes', 'no', '')),
    positive_microbiology VARCHAR(5) NOT NULL DEFAULT '' CHECK (positive_microbiology IN ('yes', 'no', '')),
    deep_or_organ_involvement VARCHAR(20) NOT NULL DEFAULT '' CHECK (deep_or_organ_involvement IN ('none', 'superficial-only', 'deep-incisional', 'organ-space', '')),
    prosthetic_implant_present VARCHAR(5) NOT NULL DEFAULT '' CHECK (prosthetic_implant_present IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_ssi_surveillance_patient_id ON surgical_site_infection_surveillance.ssi_surveillance (patient_id);
CREATE INDEX idx_ssi_surveillance_clinician_id ON surgical_site_infection_surveillance.ssi_surveillance (clinician_id);

CREATE TRIGGER trg_ssi_surveillance_updated_at
    BEFORE UPDATE ON surgical_site_infection_surveillance.ssi_surveillance
    FOR EACH ROW
    EXECUTE FUNCTION surgical_site_infection_surveillance.set_updated_at();

COMMENT ON TABLE surgical_site_infection_surveillance.ssi_surveillance IS 'CDC NHSN / UKHSA Surgical Site Infection surveillance record.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.purulent_drainage IS 'Purulent drainage present.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.positive_microbiology IS 'Positive aseptic microbiology.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.deep_or_organ_involvement IS 'Anatomical depth of SSI.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.prosthetic_implant_present IS 'Prosthetic implant in situ.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance.clinical_notes IS 'SSI surveillance notes.';
