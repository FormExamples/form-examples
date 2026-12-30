-- Patient demographic information.

CREATE TABLE united_states_fmla_family_care_certification_wh_380_f.patient (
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
    BEFORE UPDATE ON united_states_fmla_family_care_certification_wh_380_f.patient
    FOR EACH ROW
    EXECUTE FUNCTION united_states_fmla_family_care_certification_wh_380_f.set_updated_at();

COMMENT ON TABLE united_states_fmla_family_care_certification_wh_380_f.patient IS
    'Patient demographic information used by the US FMLA Medical Certification — Family Member (Form WH-380-F) record.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.deleted_at IS
    'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.name IS
    'Full patient name as recorded on the wristband.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.birth_date IS
    'Date of birth.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.sex IS
    'Sex recorded for clinical purposes: female, male, intersex, or unknown.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.email IS
    'Email address.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.postal_address_as_full_text IS
    'Postal address as a single text block.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.postcode IS
    'Postal code.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.hospital_mrn IS
    'Local hospital medical record number (MRN).';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.height_as_cm IS
    'Height in centimetres.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.weight_as_kg IS
    'Weight in kilograms.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.body_mass_index IS
    'Body mass index (BMI), kg/m^2.';
COMMENT ON COLUMN united_states_fmla_family_care_certification_wh_380_f.patient.allergies_summary IS
    'Free-text summary of known allergies.';

CREATE INDEX patient_name_trgm_idx
    ON united_states_fmla_family_care_certification_wh_380_f.patient
    USING GIN (name gin_trgm_ops);
