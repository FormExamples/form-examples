-- Main Charlson Comorbidity Index (Age-Adjusted CCI) record.

CREATE TABLE charlson_comorbidity_index.charlson_cci (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES charlson_comorbidity_index.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES charlson_comorbidity_index.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient', 'oncology', 'geriatrics', 'pre-op-clinic', '')),
    age_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (age_band IN ('under-50', '50-59', '60-69', '70-79', '80-plus', '')),
    mi_or_chf_or_pvd VARCHAR(5) NOT NULL DEFAULT '' CHECK (mi_or_chf_or_pvd IN ('0', '1', '2', '3', '')),
    cva_dementia_copd VARCHAR(10) NOT NULL DEFAULT '' CHECK (cva_dementia_copd IN ('0', '1', '2', '3-plus', '4', '5', '')),
    diabetes_tier VARCHAR(20) NOT NULL DEFAULT '' CHECK (diabetes_tier IN ('none', 'uncomplicated', 'end-organ-damage', '')),
    liver_tier VARCHAR(20) NOT NULL DEFAULT '' CHECK (liver_tier IN ('none', 'mild', 'moderate-severe', '')),
    renal_disease VARCHAR(5) NOT NULL DEFAULT '' CHECK (renal_disease IN ('yes', 'no', '')),
    hemiplegia VARCHAR(5) NOT NULL DEFAULT '' CHECK (hemiplegia IN ('yes', 'no', '')),
    malignancy_tier VARCHAR(20) NOT NULL DEFAULT '' CHECK (malignancy_tier IN ('none', 'localized-or-haem', 'metastatic', '')),
    aids VARCHAR(5) NOT NULL DEFAULT '' CHECK (aids IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_charlson_cci_patient_id ON charlson_comorbidity_index.charlson_cci (patient_id);
CREATE INDEX idx_charlson_cci_clinician_id ON charlson_comorbidity_index.charlson_cci (clinician_id);

CREATE TRIGGER trg_charlson_cci_updated_at
    BEFORE UPDATE ON charlson_comorbidity_index.charlson_cci
    FOR EACH ROW
    EXECUTE FUNCTION charlson_comorbidity_index.set_updated_at();

COMMENT ON TABLE charlson_comorbidity_index.charlson_cci IS 'Age-adjusted Charlson Comorbidity Index record.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.age_band IS 'Age bracket for Charlson points.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.mi_or_chf_or_pvd IS 'Count of MI/CHF/PVD comorbidities.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.cva_dementia_copd IS 'Count of CVA/dementia/COPD/CTD/PUD comorbidities.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.diabetes_tier IS 'Diabetes severity tier.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.liver_tier IS 'Liver disease severity tier.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.renal_disease IS 'Moderate-to-severe CKD.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.hemiplegia IS 'Hemiplegia or paraplegia.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.malignancy_tier IS 'Malignancy severity tier.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.aids IS 'AIDS diagnosis.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci.clinical_notes IS 'Clinical notes.';
