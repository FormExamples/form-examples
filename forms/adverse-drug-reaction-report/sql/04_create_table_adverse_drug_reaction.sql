-- Main Adverse Drug Reaction (ADR) Report & Naranjo Scale record.

CREATE TABLE adverse_drug_reaction_report.adverse_drug_reaction (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES adverse_drug_reaction_report.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES adverse_drug_reaction_report.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient-ward', 'primary-care', 'community-pharmacy', 'emergency-department', '')),
    suspected_drug VARCHAR(120) NOT NULL DEFAULT '',
    seriousness VARCHAR(25) NOT NULL DEFAULT '' CHECK (seriousness IN ('non-serious', 'hospitalisation', 'life-threatening', 'fatal', 'disability', 'congenital-anomaly', '')),
    prior_conclusive_reports VARCHAR(10) NOT NULL DEFAULT '' CHECK (prior_conclusive_reports IN ('yes', 'no', 'unknown', '')),
    appeared_after_drug VARCHAR(10) NOT NULL DEFAULT '' CHECK (appeared_after_drug IN ('yes', 'no', 'unknown', '')),
    improved_on_discontinuation VARCHAR(10) NOT NULL DEFAULT '' CHECK (improved_on_discontinuation IN ('yes', 'no', 'unknown', '')),
    reappeared_on_rechallenge VARCHAR(10) NOT NULL DEFAULT '' CHECK (reappeared_on_rechallenge IN ('yes', 'no', 'unknown', '')),
    alternative_causes_present VARCHAR(10) NOT NULL DEFAULT '' CHECK (alternative_causes_present IN ('yes', 'no', 'unknown', '')),
    reappeared_with_placebo VARCHAR(10) NOT NULL DEFAULT '' CHECK (reappeared_with_placebo IN ('yes', 'no', 'unknown', '')),
    toxic_drug_concentration VARCHAR(10) NOT NULL DEFAULT '' CHECK (toxic_drug_concentration IN ('yes', 'no', 'unknown', '')),
    dose_response_relationship VARCHAR(10) NOT NULL DEFAULT '' CHECK (dose_response_relationship IN ('yes', 'no', 'unknown', '')),
    similar_prior_reaction VARCHAR(10) NOT NULL DEFAULT '' CHECK (similar_prior_reaction IN ('yes', 'no', 'unknown', '')),
    confirmed_by_objective_evidence VARCHAR(10) NOT NULL DEFAULT '' CHECK (confirmed_by_objective_evidence IN ('yes', 'no', 'unknown', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_adverse_drug_reaction_patient_id ON adverse_drug_reaction_report.adverse_drug_reaction (patient_id);
CREATE INDEX idx_adverse_drug_reaction_clinician_id ON adverse_drug_reaction_report.adverse_drug_reaction (clinician_id);

CREATE TRIGGER trg_adverse_drug_reaction_updated_at
    BEFORE UPDATE ON adverse_drug_reaction_report.adverse_drug_reaction
    FOR EACH ROW
    EXECUTE FUNCTION adverse_drug_reaction_report.set_updated_at();

COMMENT ON TABLE adverse_drug_reaction_report.adverse_drug_reaction IS 'Adverse Drug Reaction pharmacovigilance report and Naranjo causality record.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.suspected_drug IS 'Suspected medicinal product or vaccine.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.seriousness IS 'ICH E2A regulatory seriousness category.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.prior_conclusive_reports IS '1. Are there previous conclusive reports on this reaction?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.appeared_after_drug IS '2. Did the adverse event appear after the suspected drug was given?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.improved_on_discontinuation IS '3. Did the reaction improve when the drug was discontinued or antagonist given?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.reappeared_on_rechallenge IS '4. Did the reaction reappear when the drug was readministered?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.alternative_causes_present IS '5. Are there alternative causes that could have caused the reaction?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.reappeared_with_placebo IS '6. Did the reaction reappear when a placebo was given?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.toxic_drug_concentration IS '7. Was the drug detected in blood/fluids in toxic concentrations?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.dose_response_relationship IS '8. Was the reaction more severe when dose increased or less severe when decreased?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.similar_prior_reaction IS '9. Did the patient have a similar reaction to the same or similar drugs previously?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.confirmed_by_objective_evidence IS '10. Was the adverse event confirmed by objective evidence?';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction.clinical_notes IS 'Reaction narrative and outcome.';
