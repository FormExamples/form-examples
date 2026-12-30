-- Main US Navy Circumference Body Fat Percentage Calculator record.

CREATE TABLE body_fat_percentage_navy_calculator.navy_body_fat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES body_fat_percentage_navy_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES body_fat_percentage_navy_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('sports-medicine', 'dietetics', 'self-assessment', '')),
    sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (sex IN ('male', 'female', '')),
    height_cm NUMERIC(5,1) CHECK (height_cm IS NULL OR height_cm BETWEEN 130 AND 225),
    neck_cm NUMERIC(4,1) CHECK (neck_cm IS NULL OR neck_cm BETWEEN 25 AND 60),
    waist_cm NUMERIC(5,1) CHECK (waist_cm IS NULL OR waist_cm BETWEEN 45 AND 200),
    hip_cm NUMERIC(5,1) CHECK (hip_cm IS NULL OR hip_cm BETWEEN 60 AND 200),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_navy_body_fat_patient_id ON body_fat_percentage_navy_calculator.navy_body_fat (patient_id);
CREATE INDEX idx_navy_body_fat_clinician_id ON body_fat_percentage_navy_calculator.navy_body_fat (clinician_id);

CREATE TRIGGER trg_navy_body_fat_updated_at
    BEFORE UPDATE ON body_fat_percentage_navy_calculator.navy_body_fat
    FOR EACH ROW
    EXECUTE FUNCTION body_fat_percentage_navy_calculator.set_updated_at();

COMMENT ON TABLE body_fat_percentage_navy_calculator.navy_body_fat IS 'US Navy circumference body fat percentage record.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.sex IS 'Biological sex.';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.height_cm IS 'Height (cm).';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.neck_cm IS 'Neck circumference (cm).';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.waist_cm IS 'Waist circumference (cm).';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.hip_cm IS 'Hip circumference (cm).';
COMMENT ON COLUMN body_fat_percentage_navy_calculator.navy_body_fat.clinical_notes IS 'Body composition notes.';
