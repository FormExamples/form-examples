-- Patient demographic information and anthropometrics.

CREATE TABLE dietic_assessment.patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    given_name VARCHAR(255) NOT NULL DEFAULT '',
    family_name VARCHAR(255) NOT NULL,
    birth_date DATE,
    sex VARCHAR(20) NOT NULL DEFAULT '' CHECK (sex IN ('female', 'male', 'intersex', 'prefer-not-to-say', '')),
    email TEXT,
    phone TEXT,
    postal_address_as_full_text TEXT,
    country_as_iso_3166_1_alpha_2 CHAR(2),
    postcode TEXT,
    united_kingdom_nhs_number VARCHAR(20) UNIQUE,
    height_as_cm NUMERIC(5,1),
    weight_as_kg NUMERIC(5,1),
    body_mass_index NUMERIC(4,1),
    waist_as_cm NUMERIC(5,1),
    mid_upper_arm_circumference_as_cm NUMERIC(4,1),
    calf_circumference_as_cm NUMERIC(4,1),
    preferred_language TEXT,
    ethnicity TEXT
);

CREATE TRIGGER trigger_patient_updated_at
    BEFORE UPDATE ON dietic_assessment.patient
    FOR EACH ROW
    EXECUTE FUNCTION dietic_assessment.set_updated_at();

COMMENT ON TABLE dietic_assessment.patient IS
    'Patient.';
COMMENT ON COLUMN dietic_assessment.patient.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN dietic_assessment.patient.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN dietic_assessment.patient.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN dietic_assessment.patient.deleted_at IS
    'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN dietic_assessment.patient.given_name IS
    'Given name or names. Blank if not recorded, or if the person has only one name.';
COMMENT ON COLUMN dietic_assessment.patient.family_name IS
    'Family name, or the whole name if the person has only one name.';
COMMENT ON COLUMN dietic_assessment.patient.birth_date IS
    'Birth date, such as for calculating age and for the paediatric safety flag.';
COMMENT ON COLUMN dietic_assessment.patient.sex IS
    'Sex, such as for sex-adjusted hand-grip strength cut-offs.';
COMMENT ON COLUMN dietic_assessment.patient.email IS
    'Email address.';
COMMENT ON COLUMN dietic_assessment.patient.phone IS
    'Phone number.';
COMMENT ON COLUMN dietic_assessment.patient.postal_address_as_full_text IS
    'Postal address as full text.';
COMMENT ON COLUMN dietic_assessment.patient.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2 format, such as for validating the postal address.';
COMMENT ON COLUMN dietic_assessment.patient.postcode IS
    'Postal code, such as for validating the postal address.';
COMMENT ON COLUMN dietic_assessment.patient.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';
COMMENT ON COLUMN dietic_assessment.patient.height_as_cm IS
    'Height measurement in cm, such as for calculating body mass index (BMI).';
COMMENT ON COLUMN dietic_assessment.patient.weight_as_kg IS
    'Weight measurement in kg, such as for calculating body mass index (BMI).';
COMMENT ON COLUMN dietic_assessment.patient.body_mass_index IS
    'Body mass index (BMI) measurement, i.e. weight in kg divided by the square of height in metres.';
COMMENT ON COLUMN dietic_assessment.patient.waist_as_cm IS
    'Waist circumference measurement in cm, such as for calculating waist-height ratio (WHR).';
COMMENT ON COLUMN dietic_assessment.patient.mid_upper_arm_circumference_as_cm IS
    'Mid-upper-arm circumference (MUAC) measurement in cm, such as for estimating the MUST body mass index component when weighing is declined or impractical.';
COMMENT ON COLUMN dietic_assessment.patient.calf_circumference_as_cm IS
    'Calf circumference measurement in cm, such as for supporting the GLIM reduced-muscle-mass phenotypic criterion.';
COMMENT ON COLUMN dietic_assessment.patient.preferred_language IS
    'Preferred language, such as for deciding whether an interpreter is required.';
COMMENT ON COLUMN dietic_assessment.patient.ethnicity IS
    'Ethnicity, such as for interpreting body mass index thresholds and for cultural dietary requirements.';

CREATE INDEX patient_index_gto
    ON dietic_assessment.patient
    USING GIN ((
        given_name || ' ' || family_name
    ) gin_trgm_ops);
