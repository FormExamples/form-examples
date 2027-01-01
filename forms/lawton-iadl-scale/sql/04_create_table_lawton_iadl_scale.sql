-- Main Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale record.

CREATE TABLE lawton_iadl_scale.lawton_iadl_scale (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES lawton_iadl_scale.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES lawton_iadl_scale.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('geriatric-clinic', 'primary-care', 'community', 'discharge-planning', '')),
    telephone VARCHAR(15) NOT NULL DEFAULT '' CHECK (telephone IN ('independent', 'assisted', 'dependent', '')),
    shopping VARCHAR(15) NOT NULL DEFAULT '' CHECK (shopping IN ('independent', 'dependent', '')),
    food_preparation VARCHAR(15) NOT NULL DEFAULT '' CHECK (food_preparation IN ('independent', 'dependent', '')),
    housekeeping VARCHAR(15) NOT NULL DEFAULT '' CHECK (housekeeping IN ('independent', 'assisted', 'dependent', '')),
    laundry VARCHAR(15) NOT NULL DEFAULT '' CHECK (laundry IN ('independent', 'assisted', 'dependent', '')),
    transportation VARCHAR(15) NOT NULL DEFAULT '' CHECK (transportation IN ('independent', 'assisted', 'dependent', '')),
    medications VARCHAR(15) NOT NULL DEFAULT '' CHECK (medications IN ('independent', 'dependent', '')),
    finances VARCHAR(15) NOT NULL DEFAULT '' CHECK (finances IN ('independent', 'assisted', 'dependent', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_lawton_iadl_scale_patient_id ON lawton_iadl_scale.lawton_iadl_scale (patient_id);
CREATE INDEX idx_lawton_iadl_scale_clinician_id ON lawton_iadl_scale.lawton_iadl_scale (clinician_id);

CREATE TRIGGER trg_lawton_iadl_scale_updated_at
    BEFORE UPDATE ON lawton_iadl_scale.lawton_iadl_scale
    FOR EACH ROW
    EXECUTE FUNCTION lawton_iadl_scale.set_updated_at();

COMMENT ON TABLE lawton_iadl_scale.lawton_iadl_scale IS 'Lawton-Brody IADL (0-8) assessment record.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.telephone IS '1. Ability to use telephone';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.shopping IS '2. Shopping';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.food_preparation IS '3. Food preparation';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.housekeeping IS '4. Housekeeping';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.laundry IS '5. Laundry';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.transportation IS '6. Mode of transportation';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.medications IS '7. Responsibility for own medications';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.finances IS '8. Ability to handle finances';
COMMENT ON COLUMN lawton_iadl_scale.lawton_iadl_scale.clinical_notes IS 'Clinical notes.';
