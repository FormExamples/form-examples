-- Main LRINEC Score for Necrotizing Fasciitis record.

CREATE TABLE lrinec_score_for_necrotizing_fasciitis.lrinec_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES lrinec_score_for_necrotizing_fasciitis.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES lrinec_score_for_necrotizing_fasciitis.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency', 'general-surgery', 'icu', '')),
    crp_level VARCHAR(15) NOT NULL DEFAULT '' CHECK (crp_level IN ('under-150', '150-or-more', '')),
    wbc_level VARCHAR(15) NOT NULL DEFAULT '' CHECK (wbc_level IN ('under-15', '15-to-25', 'over-25', '')),
    hb_level VARCHAR(15) NOT NULL DEFAULT '' CHECK (hb_level IN ('over-13-5', '11-to-13-5', 'under-11', '')),
    sodium_level VARCHAR(15) NOT NULL DEFAULT '' CHECK (sodium_level IN ('135-or-more', 'under-135', '')),
    creatinine_level VARCHAR(15) NOT NULL DEFAULT '' CHECK (creatinine_level IN ('141-or-less', 'over-141', '')),
    glucose_level VARCHAR(15) NOT NULL DEFAULT '' CHECK (glucose_level IN ('10-or-less', 'over-10', '')),
    pain_out_of_proportion VARCHAR(5) NOT NULL DEFAULT '' CHECK (pain_out_of_proportion IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_lrinec_score_patient_id ON lrinec_score_for_necrotizing_fasciitis.lrinec_score (patient_id);
CREATE INDEX idx_lrinec_score_clinician_id ON lrinec_score_for_necrotizing_fasciitis.lrinec_score (clinician_id);

CREATE TRIGGER trg_lrinec_score_updated_at
    BEFORE UPDATE ON lrinec_score_for_necrotizing_fasciitis.lrinec_score
    FOR EACH ROW
    EXECUTE FUNCTION lrinec_score_for_necrotizing_fasciitis.set_updated_at();

COMMENT ON TABLE lrinec_score_for_necrotizing_fasciitis.lrinec_score IS 'LRINEC score for necrotizing soft-tissue infection record.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.crp_level IS 'CRP band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.wbc_level IS 'WBC band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.hb_level IS 'Haemoglobin band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.sodium_level IS 'Sodium band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.creatinine_level IS 'Creatinine band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.glucose_level IS 'Glucose band.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.pain_out_of_proportion IS 'Clinical red-flag override present.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score.clinical_notes IS 'Surgical exam notes.';
