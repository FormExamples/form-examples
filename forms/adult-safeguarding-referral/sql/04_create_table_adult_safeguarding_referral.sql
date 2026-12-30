-- Main Adult Safeguarding Referral (Care Act 2014 s.42) record.

CREATE TABLE adult_safeguarding_referral.adult_safeguarding_referral (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES adult_safeguarding_referral.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES adult_safeguarding_referral.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('acute-hospital', 'primary-care', 'community', 'care-home', 'other', '')),
    has_care_needs VARCHAR(5) NOT NULL DEFAULT '' CHECK (has_care_needs IN ('yes', 'no', '')),
    experiencing_abuse_or_neglect VARCHAR(5) NOT NULL DEFAULT '' CHECK (experiencing_abuse_or_neglect IN ('yes', 'no', '')),
    unable_to_protect_self VARCHAR(5) NOT NULL DEFAULT '' CHECK (unable_to_protect_self IN ('yes', 'no', '')),
    abuse_type VARCHAR(25) NOT NULL DEFAULT '' CHECK (abuse_type IN ('physical', 'domestic', 'sexual', 'psychological', 'financial', 'modern-slavery', 'discriminatory', 'organisational', 'neglect', 'self-neglect', '')),
    immediate_danger VARCHAR(5) NOT NULL DEFAULT '' CHECK (immediate_danger IN ('yes', 'no', '')),
    suspected_crime VARCHAR(5) NOT NULL DEFAULT '' CHECK (suspected_crime IN ('yes', 'no', '')),
    others_at_risk VARCHAR(5) NOT NULL DEFAULT '' CHECK (others_at_risk IN ('yes', 'no', '')),
    coercion_or_duress VARCHAR(5) NOT NULL DEFAULT '' CHECK (coercion_or_duress IN ('yes', 'no', '')),
    adult_consent_given VARCHAR(20) NOT NULL DEFAULT '' CHECK (adult_consent_given IN ('yes', 'no', 'lacks-capacity', '')),
    desired_outcome TEXT NOT NULL DEFAULT '',
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_adult_safeguarding_referral_patient_id ON adult_safeguarding_referral.adult_safeguarding_referral (patient_id);
CREATE INDEX idx_adult_safeguarding_referral_clinician_id ON adult_safeguarding_referral.adult_safeguarding_referral (clinician_id);

CREATE TRIGGER trg_adult_safeguarding_referral_updated_at
    BEFORE UPDATE ON adult_safeguarding_referral.adult_safeguarding_referral
    FOR EACH ROW
    EXECUTE FUNCTION adult_safeguarding_referral.set_updated_at();

COMMENT ON TABLE adult_safeguarding_referral.adult_safeguarding_referral IS 'Care Act 2014 s.42 adult safeguarding referral record.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.patient_identifier IS 'Local adult identifier.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.assessed_at IS 'Referral timestamp.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.care_setting IS 'Setting where concern arose.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.has_care_needs IS 'Care Act s.42 criterion 1.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.experiencing_abuse_or_neglect IS 'Care Act s.42 criterion 2.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.unable_to_protect_self IS 'Care Act s.42 criterion 3.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.abuse_type IS 'Primary Care Act abuse category.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.immediate_danger IS 'Immediate danger present.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.suspected_crime IS 'Criminal offence suspected.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.others_at_risk IS 'Others at risk of harm.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.coercion_or_duress IS 'Coercion or duress suspected.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.adult_consent_given IS 'Consent status under Making Safeguarding Personal.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.desired_outcome IS 'Adult''s stated wishes and desired outcomes.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral.clinical_notes IS 'Factual incident summary.';
