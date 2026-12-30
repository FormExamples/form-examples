-- Patient demographic information.

CREATE TABLE pressure_ulcer_staging_and_push_tool.patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    name VARCHAR(255) NOT NULL,
    birth_date DATE NOT NULL,
    sex VARCHAR(20) NOT NULL DEFAULT '' CHECK (sex IN ('female', 'male', 'intersex', 'unknown', '')),
    email TEXT,
    phone TEXT,
    postal_address_as_full_text TEXT,
    country_as_iso_3166_1_alpha_2 CHAR(2),
    postcode TEXT,
    united_kingdom_nhs_number VARCHAR(20) UNIQUE,
    hospital_mrn VARCHAR(50),
    height_as_cm NUMERIC(5,1),
    weight_as_kg NUMERIC(5,1),
    body_mass_index NUMERIC(4,1),
    allergies_summary TEXT NOT NULL DEFAULT ''
);

CREATE TRIGGER trigger_patient_updated_at
    BEFORE UPDATE ON pressure_ulcer_staging_and_push_tool.patient
    FOR EACH ROW
    EXECUTE FUNCTION pressure_ulcer_staging_and_push_tool.set_updated_at();

COMMENT ON TABLE pressure_ulcer_staging_and_push_tool.patient IS
    'Patient demographic information used by the Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool record.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.deleted_at IS
    'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.name IS
    'Full patient name as recorded on the wristband.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.birth_date IS
    'Date of birth.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.sex IS
    'Sex recorded for clinical purposes: female, male, intersex, or unknown.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.email IS
    'Email address.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.postal_address_as_full_text IS
    'Postal address as a single text block.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.postcode IS
    'Postal code.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.hospital_mrn IS
    'Local hospital medical record number (MRN).';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.height_as_cm IS
    'Height in centimetres.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.weight_as_kg IS
    'Weight in kilograms.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.body_mass_index IS
    'Body mass index (BMI), kg/m^2.';
COMMENT ON COLUMN pressure_ulcer_staging_and_push_tool.patient.allergies_summary IS
    'Free-text summary of known allergies.';

CREATE INDEX patient_name_trgm_idx
    ON pressure_ulcer_staging_and_push_tool.patient
    USING GIN (name gin_trgm_ops);
