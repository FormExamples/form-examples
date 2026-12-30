-- Main Mid-Parental Target Height Calculator (Tanner Formula) record.

CREATE TABLE mid_parental_target_height_calculator.mid_parental_ht (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES mid_parental_target_height_calculator.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES mid_parental_target_height_calculator.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatric-endocrinology', 'paediatrics', 'primary-care', '')),
    mother_height_cm NUMERIC(5,1) CHECK (mother_height_cm IS NULL OR mother_height_cm BETWEEN 120 AND 215),
    father_height_cm NUMERIC(5,1) CHECK (father_height_cm IS NULL OR father_height_cm BETWEEN 125 AND 230),
    child_sex VARCHAR(10) NOT NULL DEFAULT '' CHECK (child_sex IN ('male', 'female', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_mid_parental_ht_patient_id ON mid_parental_target_height_calculator.mid_parental_ht (patient_id);
CREATE INDEX idx_mid_parental_ht_clinician_id ON mid_parental_target_height_calculator.mid_parental_ht (clinician_id);

CREATE TRIGGER trg_mid_parental_ht_updated_at
    BEFORE UPDATE ON mid_parental_target_height_calculator.mid_parental_ht
    FOR EACH ROW
    EXECUTE FUNCTION mid_parental_target_height_calculator.set_updated_at();

COMMENT ON TABLE mid_parental_target_height_calculator.mid_parental_ht IS 'Tanner mid-parental genetic target height calculation record.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.mother_height_cm IS 'Mother height (cm).';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.father_height_cm IS 'Father height (cm).';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.child_sex IS 'Child biological sex.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht.clinical_notes IS 'Growth clinic notes.';
