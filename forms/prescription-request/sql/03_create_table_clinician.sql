-- Clinician employee information provided by the employer.

CREATE TABLE prescription_request.clinician (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    given_name TEXT NOT NULL DEFAULT '',
    family_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    postal_address_as_full_text TEXT,
    country_as_iso_3166_1_alpha_2 CHAR(2),
    postcode TEXT,
    role TEXT NOT NULL DEFAULT '' CHECK (role IN ( 'anaesthetist', 'surgeon', 'preop-nurse', 'perioperative-physician', 'geriatrician', 'pharmacist', 'other', '' )),
    registration_body TEXT NOT NULL DEFAULT '' CHECK (registration_body IN ('GMC', 'NMC', 'HCPC', 'GPhC', 'other', '')),
    registration_number TEXT NOT NULL DEFAULT '',
    united_kingdom_nhs_number CHAR(12)UNIQUE
);

CREATE TRIGGER trigger_clinician_updated_at
    BEFORE UPDATE ON prescription_request.clinician
    FOR EACH ROW
    EXECUTE FUNCTION prescription_request.set_updated_at();

COMMENT ON TABLE prescription_request.clinician IS
    'Clinician';
COMMENT ON COLUMN prescription_request.clinician.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN prescription_request.clinician.created_at IS
    'Timestamp when the record was created.';
COMMENT ON COLUMN prescription_request.clinician.updated_at IS
    'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN prescription_request.clinician.given_name IS
    'Given name or names. Blank if not recorded, or if the person has only one name.';
COMMENT ON COLUMN prescription_request.clinician.family_name IS
    'Family name, or the whole name if the person has only one name.';
COMMENT ON COLUMN prescription_request.clinician.email IS
    'Email address.';
COMMENT ON COLUMN prescription_request.clinician.phone IS
    'Phone number.';
COMMENT ON COLUMN prescription_request.clinician.postal_address_as_full_text IS
    'Postal address as full text.';
COMMENT ON COLUMN prescription_request.clinician.country_as_iso_3166_1_alpha_2 IS
    'Country as ISO 3166-1 alpha-2 format, such as for validating the postal address.';
COMMENT ON COLUMN prescription_request.clinician.postcode IS
    'Postal code, such as for validating the postal address.';
COMMENT ON COLUMN prescription_request.clinician.role IS
    'Clinician role.';
COMMENT ON COLUMN prescription_request.clinician.registration_body IS
    'Clinician registration body.';
COMMENT ON COLUMN prescription_request.clinician.registration_number IS
    'Clinician registration number.';
COMMENT ON COLUMN prescription_request.clinician.united_kingdom_nhs_number IS
    'United Kingdom NHS number, unique per person.';

CREATE INDEX clinician_index_gto
    ON prescription_request.clinician
    USING GIN ((
        given_name || ' ' || family_name
    ) gin_trgm_ops);

COMMENT ON COLUMN prescription_request.clinician.deleted_at IS
    'Soft-delete timestamp; NULL when the row is live.';
