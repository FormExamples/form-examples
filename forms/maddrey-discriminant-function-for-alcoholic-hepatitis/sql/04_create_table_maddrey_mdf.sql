-- Main Maddrey's Discriminant Function for Alcoholic Hepatitis record.

CREATE TABLE maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES maddrey_discriminant_function_for_alcoholic_hepatitis.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES maddrey_discriminant_function_for_alcoholic_hepatitis.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('hepatology', 'acute-medicine', 'icu', '')),
    patient_pt_sec NUMERIC(5,1) CHECK (patient_pt_sec IS NULL OR patient_pt_sec BETWEEN 8 AND 120),
    control_pt_sec NUMERIC(4,1) CHECK (control_pt_sec IS NULL OR control_pt_sec BETWEEN 8 AND 20),
    bilirubin_umol_l NUMERIC(6,1) CHECK (bilirubin_umol_l IS NULL OR bilirubin_umol_l BETWEEN 1 AND 1500),
    infection_screened VARCHAR(5) NOT NULL DEFAULT '' CHECK (infection_screened IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_maddrey_mdf_patient_id ON maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf (patient_id);
CREATE INDEX idx_maddrey_mdf_clinician_id ON maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf (clinician_id);

CREATE TRIGGER trg_maddrey_mdf_updated_at
    BEFORE UPDATE ON maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf
    FOR EACH ROW
    EXECUTE FUNCTION maddrey_discriminant_function_for_alcoholic_hepatitis.set_updated_at();

COMMENT ON TABLE maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf IS 'Maddrey''s Discriminant Function alcoholic hepatitis severity record.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.patient_pt_sec IS 'Patient prothrombin time (seconds).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.control_pt_sec IS 'Laboratory control PT (seconds).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.bilirubin_umol_l IS 'Serum total bilirubin (umol/L).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.infection_screened IS 'Pre-steroid infection screen completed.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf.clinical_notes IS 'Hepatology notes.';
