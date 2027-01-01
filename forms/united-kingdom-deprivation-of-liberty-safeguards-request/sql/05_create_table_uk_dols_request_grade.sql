-- Computed UK Deprivation of Liberty Safeguards (DoLS Form 1) Request grading result.

CREATE TABLE united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    uk_dols_request_id UUID NOT NULL UNIQUE REFERENCES united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('dols-not-triggered-review-restrictions', 'standard-dols-request-required', 'urgent-and-standard-dols-required', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_uk_dols_request_grade_updated_at
    BEFORE UPDATE ON united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_deprivation_of_liberty_safeguards_request.set_updated_at();

COMMENT ON TABLE united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade IS 'Computed UK Deprivation of Liberty Safeguards (DoLS Form 1) Request grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.uk_dols_request_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.score IS 'DoLS screening score (0-8); no score decides deprivation of liberty.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.risk_band IS 'DoLS authorization outcome band.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.recommended_action IS 'Recommended Managing Authority action.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_deprivation_of_liberty_safeguards_request.uk_dols_request_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
