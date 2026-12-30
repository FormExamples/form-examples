-- Main United States FMLA Medical Certification (Form WH-380-E) record.

CREATE TABLE united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_states_fmla_medical_certification_wh_380_e.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_states_fmla_medical_certification_wh_380_e.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('outpatient-clinic', 'specialty-clinic', 'hospital', 'occupational-health', '')),
    inpatient_care VARCHAR(5) NOT NULL DEFAULT '' CHECK (inpatient_care IN ('yes', 'no', '')),
    incapacity_plus_treatment VARCHAR(5) NOT NULL DEFAULT '' CHECK (incapacity_plus_treatment IN ('yes', 'no', '')),
    pregnancy_or_prenatal VARCHAR(5) NOT NULL DEFAULT '' CHECK (pregnancy_or_prenatal IN ('yes', 'no', '')),
    chronic_condition VARCHAR(5) NOT NULL DEFAULT '' CHECK (chronic_condition IN ('yes', 'no', '')),
    permanent_or_multiple_treatments VARCHAR(5) NOT NULL DEFAULT '' CHECK (permanent_or_multiple_treatments IN ('yes', 'no', '')),
    unable_essential_functions VARCHAR(5) NOT NULL DEFAULT '' CHECK (unable_essential_functions IN ('yes', 'no', '')),
    leave_schedule_type VARCHAR(20) NOT NULL DEFAULT '' CHECK (leave_schedule_type IN ('continuous', 'intermittent', 'reduced-schedule', 'none', '')),
    gina_genetic_info_excluded VARCHAR(5) NOT NULL DEFAULT '' CHECK (gina_genetic_info_excluded IN ('yes', 'no', '')),
    provider_signed VARCHAR(5) NOT NULL DEFAULT '' CHECK (provider_signed IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_us_fmla_wh380e_patient_id ON united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e (patient_id);
CREATE INDEX idx_us_fmla_wh380e_clinician_id ON united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e (clinician_id);

CREATE TRIGGER trg_us_fmla_wh380e_updated_at
    BEFORE UPDATE ON united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e
    FOR EACH ROW
    EXECUTE FUNCTION united_states_fmla_medical_certification_wh_380_e.set_updated_at();

COMMENT ON TABLE united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e IS 'US FMLA Form WH-380-E healthcare provider medical certification record.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.inpatient_care IS 'Inpatient care criterion.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.incapacity_plus_treatment IS 'Incapacity >3 days + treatment.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.pregnancy_or_prenatal IS 'Pregnancy or prenatal care.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.chronic_condition IS 'Chronic serious health condition.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.permanent_or_multiple_treatments IS 'Permanent/long-term or multiple treatments.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.unable_essential_functions IS 'Unable to perform essential job functions.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.leave_schedule_type IS 'Leave schedule pattern.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.gina_genetic_info_excluded IS 'GINA genetic info excluded.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.provider_signed IS 'Provider signed certification.';
COMMENT ON COLUMN united_states_fmla_medical_certification_wh_380_e.us_fmla_wh380e.clinical_notes IS 'Medical facts summary.';
