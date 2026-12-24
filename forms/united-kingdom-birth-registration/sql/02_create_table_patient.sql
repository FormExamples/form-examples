-- Patient demographic information for the child whose birth is being registered.

CREATE TABLE united_kingdom_birth_registration.patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    given_name VARCHAR(255) NOT NULL DEFAULT '',
    family_name VARCHAR(255) NOT NULL,
    birth_date DATE NOT NULL,
    sex VARCHAR(20) NOT NULL DEFAULT '' CHECK (sex IN ('female', 'male', 'indeterminate', '')),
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
    BEFORE UPDATE ON united_kingdom_birth_registration.patient
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_birth_registration.set_updated_at();

COMMENT ON TABLE united_kingdom_birth_registration.patient IS
    'Patient demographic information for the child whose birth is being registered.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.deleted_at IS
    'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.given_name IS
    'Given name or names. Blank if not recorded, or if the person has only one name.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.family_name IS
    'Family name, or the whole name if the person has only one name.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.birth_date IS
    'Date of birth of the child.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.sex IS
    'Sex recorded for the child: female, male, or indeterminate.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.email IS
    'Email address.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.postal_address_as_full_text IS
    'Postal address as a single text block.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.postcode IS
    'Postal code.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.hospital_mrn IS
    'Local hospital medical record number (MRN).';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.height_as_cm IS
    'Height in centimetres.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.weight_as_kg IS
    'Weight in kilograms.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.body_mass_index IS
    'Body mass index (BMI), kg/m^2.';
COMMENT ON COLUMN united_kingdom_birth_registration.patient.allergies_summary IS
    'Free-text summary of known allergies.';

CREATE INDEX patient_name_trgm_idx
    ON united_kingdom_birth_registration.patient
    USING GIN ((given_name || ' ' || family_name) gin_trgm_ops);
