-- Computed Surgical Site Infection (SSI) Surveillance Form grading result.

CREATE TABLE surgical_site_infection_surveillance.ssi_surveillance_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ssi_surveillance_id UUID NOT NULL UNIQUE REFERENCES surgical_site_infection_surveillance.ssi_surveillance(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-ssi-identified', 'superficial-incisional-ssi', 'deep-or-organ-space-ssi', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ssi_surveillance_grade_updated_at
    BEFORE UPDATE ON surgical_site_infection_surveillance.ssi_surveillance_grade
    FOR EACH ROW
    EXECUTE FUNCTION surgical_site_infection_surveillance.set_updated_at();

COMMENT ON TABLE surgical_site_infection_surveillance.ssi_surveillance_grade IS 'Computed Surgical Site Infection (SSI) Surveillance Form grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.ssi_surveillance_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.score IS 'SSI surveillance severity score (0-10).';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.risk_band IS 'SSI surveillance classification.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.recommended_action IS 'Recommended SSI management.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN surgical_site_infection_surveillance.ssi_surveillance_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
