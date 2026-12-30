-- Main United States POLST — Portable Medical Orders record.

CREATE TABLE united_states_polst_portable_medical_orders.us_polst_order (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_states_polst_portable_medical_orders.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_states_polst_portable_medical_orders.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('outpatient-clinic', 'hospital-discharge', 'skilled-nursing', 'palliative-hospice', '')),
    cpr_order VARCHAR(15) NOT NULL DEFAULT '' CHECK (cpr_order IN ('attempt-cpr', 'dnr', '')),
    medical_interventions VARCHAR(25) NOT NULL DEFAULT '' CHECK (medical_interventions IN ('full-treatment', 'selective-treatment', 'comfort-focused', '')),
    artificial_nutrition VARCHAR(15) NOT NULL DEFAULT '' CHECK (artificial_nutrition IN ('long-term', 'trial-period', 'none', '')),
    clinician_signed VARCHAR(5) NOT NULL DEFAULT '' CHECK (clinician_signed IN ('yes', 'no', '')),
    patient_or_surrogate_signed VARCHAR(5) NOT NULL DEFAULT '' CHECK (patient_or_surrogate_signed IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_us_polst_order_patient_id ON united_states_polst_portable_medical_orders.us_polst_order (patient_id);
CREATE INDEX idx_us_polst_order_clinician_id ON united_states_polst_portable_medical_orders.us_polst_order (clinician_id);

CREATE TRIGGER trg_us_polst_order_updated_at
    BEFORE UPDATE ON united_states_polst_portable_medical_orders.us_polst_order
    FOR EACH ROW
    EXECUTE FUNCTION united_states_polst_portable_medical_orders.set_updated_at();

COMMENT ON TABLE united_states_polst_portable_medical_orders.us_polst_order IS 'US National POLST portable medical order record.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.cpr_order IS 'Section A CPR order.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.medical_interventions IS 'Section B medical intervention scope.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.artificial_nutrition IS 'Section C artificial nutrition preference.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.clinician_signed IS 'Clinician signature present.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.patient_or_surrogate_signed IS 'Patient or surrogate signature present.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order.clinical_notes IS 'Goals-of-care discussion notes.';
