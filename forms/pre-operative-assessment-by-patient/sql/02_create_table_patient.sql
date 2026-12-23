-- Patient demographic information

CREATE TABLE pre_operative_assessment_by_patient.patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    given_name VARCHAR(255) NOT NULL DEFAULT '',
    family_name VARCHAR(255) NOT NULL,
    birth_date DATE NOT NULL,
    email TEXT,
    phone TEXT,
    postal_address_as_full_text TEXT,
    country_as_iso_3166_1_alpha_2 CHAR(2),
    postcode TEXT,
    united_kingdom_nhs_number VARCHAR(20) UNIQUE,
    waist_as_cm NUMERIC(5,1),
    height_as_cm NUMERIC(5,1),
    weight_as_kg NUMERIC(5,1),
    body_mass_index NUMERIC(4,1),
    waist_height_ratio NUMERIC(4,1),
    vo2_max  NUMERIC(4,1)
);

CREATE TRIGGER trigger_patient_updated_at
    BEFORE UPDATE ON pre_operative_assessment_by_patient.patient
    FOR EACH ROW
    EXECUTE FUNCTION pre_operative_assessment_by_patient.set_updated_at();

COMMENT ON TABLE pre_operative_assessment_by_patient.patient IS
    'Patient';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.updated_at IS
    'Timestamp when the record was deleted a.k.a. soft-deleted.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.given_name IS
    'Given name or names. Blank if not recorded, or if the person has only one name.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.family_name IS
    'Family name, or the whole name if the person has only one name.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.birth_date IS
    'Birth date.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.email IS
    'Email address.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.postal_address_as_full_text IS
    'Postal address as full text.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2 format, such as for validating the postal address.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.postcode IS
    'Postal code, such as for validating the postal address.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.waist_as_cm IS
    'Waist circumference measurement in cm, such as for calculating waist-height ratio (WHR).';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.height_as_cm IS
    'Height measurement in cm, such as for calculating waist-height ratio (WHR).';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.body_mass_index IS
    'Body mass index (BMI) measurement.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.waist_height_ratio IS
    'Waist-height ratio (WHR) measurement.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.vo2_max IS
    'VO2 max measurement.';

CREATE INDEX patient_index_gto
    ON pre_operative_assessment_by_patient.patient
    USING GIN ((
        given_name || ' ' || family_name
    ) gin_trgm_ops);

COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.deleted_at IS
    'Soft-delete timestamp; NULL when the row is live.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.patient.weight_as_kg IS
    'Weight as kg.';
