-- Computed UK Blue Badge Mobility & Hidden-Disability Assessment grading result.

CREATE TABLE united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    uk_blue_badge_id UUID NOT NULL UNIQUE REFERENCES united_kingdom_blue_badge_mobility_assessment.uk_blue_badge(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('eligible-for-blue-badge', 'expert-mobility-assessment-needed', 'does-not-meet-criteria', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_uk_blue_badge_grade_updated_at
    BEFORE UPDATE ON united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_blue_badge_mobility_assessment.set_updated_at();

COMMENT ON TABLE united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade IS 'Computed UK Blue Badge Mobility & Hidden-Disability Assessment grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.uk_blue_badge_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.score IS 'Blue Badge eligibility criteria score (0-17).';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.risk_band IS 'Blue Badge eligibility outcome.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.recommended_action IS 'Recommended Blue Badge decision.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
