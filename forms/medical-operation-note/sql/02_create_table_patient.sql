-- Patient demographic information.

CREATE TABLE medical_operation_note.patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    given_name VARCHAR(255) NOT NULL DEFAULT '',
    family_name VARCHAR(255) NOT NULL,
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
    BEFORE UPDATE ON medical_operation_note.patient
    FOR EACH ROW
    EXECUTE FUNCTION medical_operation_note.set_updated_at();

COMMENT ON TABLE medical_operation_note.patient IS
    'Patient demographic information used by the operation-note record.';
COMMENT ON COLUMN medical_operation_note.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN medical_operation_note.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN medical_operation_note.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN medical_operation_note.patient.deleted_at IS
    'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN medical_operation_note.patient.given_name IS
    'Given name or names. Blank if not recorded, or if the person has only one name.';
COMMENT ON COLUMN medical_operation_note.patient.family_name IS
    'Family name, or the whole name if the person has only one name.';
COMMENT ON COLUMN medical_operation_note.patient.birth_date IS
    'Date of birth.';
COMMENT ON COLUMN medical_operation_note.patient.sex IS
    'Sex recorded for clinical purposes: female, male, intersex, or unknown.';
COMMENT ON COLUMN medical_operation_note.patient.email IS
    'Email address.';
COMMENT ON COLUMN medical_operation_note.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN medical_operation_note.patient.postal_address_as_full_text IS
    'Postal address as a single text block.';
COMMENT ON COLUMN medical_operation_note.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2.';
COMMENT ON COLUMN medical_operation_note.patient.postcode IS
    'Postal code.';
COMMENT ON COLUMN medical_operation_note.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN medical_operation_note.patient.hospital_mrn IS
    'Local hospital medical record number (MRN).';
COMMENT ON COLUMN medical_operation_note.patient.height_as_cm IS
    'Height in centimetres.';
COMMENT ON COLUMN medical_operation_note.patient.weight_as_kg IS
    'Weight in kilograms.';
COMMENT ON COLUMN medical_operation_note.patient.body_mass_index IS
    'Body mass index (BMI), kg/m^2.';
COMMENT ON COLUMN medical_operation_note.patient.allergies_summary IS
    'Free-text summary of known allergies as recorded at WHO Sign-In.';

CREATE INDEX patient_name_trgm_idx
    ON medical_operation_note.patient
    USING GIN ((given_name || ' ' || family_name) gin_trgm_ops);
