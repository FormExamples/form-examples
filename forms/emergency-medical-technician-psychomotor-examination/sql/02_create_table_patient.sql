-- Patient demographic information

CREATE TABLE emergency_medical_technician_psychomotor_examination.patient (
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
    BEFORE UPDATE ON emergency_medical_technician_psychomotor_examination.patient
    FOR EACH ROW
    EXECUTE FUNCTION emergency_medical_technician_psychomotor_examination.set_updated_at();

COMMENT ON TABLE emergency_medical_technician_psychomotor_examination.patient IS
    'Patient';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.updated_at IS
    'Timestamp when the record was deleted a.k.a. soft-deleted.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.given_name IS
    'Given name or names. Blank if not recorded, or if the person has only one name.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.family_name IS
    'Family name, or the whole name if the person has only one name.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.birth_date IS
    'Birth date.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.email IS
    'Email address.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.postal_address_as_full_text IS
    'Postal address as full text.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2 format, such as for validating the postal address.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.postcode IS
    'Postal code, such as for validating the postal address.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.waist_as_cm IS
    'Waist circumference measurement in cm, such as for calculating waist-height ratio (WHR).';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.height_as_cm IS
    'Height measurement in cm, such as for calculating waist-height ratio (WHR).';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.body_mass_index IS
    'Body mass index (BMI) measurement.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.waist_height_ratio IS
    'Waist-height ratio (WHR) measurement.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.vo2_max IS
    'VO2 max measurement.';

CREATE INDEX patient_index_gto
    ON emergency_medical_technician_psychomotor_examination.patient
    USING GIN ((
        given_name || ' ' || family_name
    ) gin_trgm_ops);

COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.deleted_at IS
    'Soft-delete timestamp; NULL when the row is live.';
COMMENT ON COLUMN emergency_medical_technician_psychomotor_examination.patient.weight_as_kg IS
    'Weight as kg.';
