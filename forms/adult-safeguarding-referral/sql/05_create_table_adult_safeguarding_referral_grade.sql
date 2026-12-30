-- Computed Adult Safeguarding Referral (Care Act 2014 s.42) grading result.

CREATE TABLE adult_safeguarding_referral.adult_safeguarding_referral_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    adult_safeguarding_referral_id UUID NOT NULL UNIQUE REFERENCES adult_safeguarding_referral.adult_safeguarding_referral(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-safeguarding-action', 'early-help-and-support', 'section-42-referral', 'immediate-emergency', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_adult_safeguarding_referral_grade_updated_at
    BEFORE UPDATE ON adult_safeguarding_referral.adult_safeguarding_referral_grade
    FOR EACH ROW
    EXECUTE FUNCTION adult_safeguarding_referral.set_updated_at();

COMMENT ON TABLE adult_safeguarding_referral.adult_safeguarding_referral_grade IS 'Computed Adult Safeguarding Referral (Care Act 2014 s.42) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.adult_safeguarding_referral_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.score IS 'Safeguarding urgency score (0-6).';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.risk_band IS 'Safeguarding pathway band.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.recommended_action IS 'Recommended safeguarding escalation.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN adult_safeguarding_referral.adult_safeguarding_referral_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
