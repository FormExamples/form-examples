-- Main MASCC Risk Index for Febrile Neutropenia record.

CREATE TABLE mascc_febrile_neutropenia_risk_index.mascc_risk_index (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES mascc_febrile_neutropenia_risk_index.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES mascc_febrile_neutropenia_risk_index.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('acute-oncology', 'haematology', 'inpatient', '')),
    burden_of_illness VARCHAR(20) NOT NULL DEFAULT '' CHECK (burden_of_illness IN ('no-or-mild', 'moderate', 'severe-or-moribund', '')),
    no_hypotension VARCHAR(5) NOT NULL DEFAULT '' CHECK (no_hypotension IN ('yes', 'no', '')),
    no_copd VARCHAR(5) NOT NULL DEFAULT '' CHECK (no_copd IN ('yes', 'no', '')),
    solid_tumour_or_no_fungal VARCHAR(5) NOT NULL DEFAULT '' CHECK (solid_tumour_or_no_fungal IN ('yes', 'no', '')),
    no_dehydration_iv VARCHAR(5) NOT NULL DEFAULT '' CHECK (no_dehydration_iv IN ('yes', 'no', '')),
    outpatient_status VARCHAR(5) NOT NULL DEFAULT '' CHECK (outpatient_status IN ('yes', 'no', '')),
    age_under_60 VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_under_60 IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_mascc_risk_index_patient_id ON mascc_febrile_neutropenia_risk_index.mascc_risk_index (patient_id);
CREATE INDEX idx_mascc_risk_index_clinician_id ON mascc_febrile_neutropenia_risk_index.mascc_risk_index (clinician_id);

CREATE TRIGGER trg_mascc_risk_index_updated_at
    BEFORE UPDATE ON mascc_febrile_neutropenia_risk_index.mascc_risk_index
    FOR EACH ROW
    EXECUTE FUNCTION mascc_febrile_neutropenia_risk_index.set_updated_at();

COMMENT ON TABLE mascc_febrile_neutropenia_risk_index.mascc_risk_index IS 'MASCC febrile neutropenia risk index record.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.burden_of_illness IS 'Burden of illness tier.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.no_hypotension IS 'Absence of hypotension.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.no_copd IS 'Absence of COPD.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.solid_tumour_or_no_fungal IS 'Solid tumour or no prior fungal infection.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.no_dehydration_iv IS 'No dehydration requiring IV fluids.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.outpatient_status IS 'Outpatient at onset.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.age_under_60 IS 'Age under 60 years.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index.clinical_notes IS 'Acute oncology notes.';
