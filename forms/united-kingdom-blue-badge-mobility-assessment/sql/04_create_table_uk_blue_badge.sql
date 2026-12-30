-- Main UK Blue Badge Mobility & Hidden-Disability Assessment record.

CREATE TABLE united_kingdom_blue_badge_mobility_assessment.uk_blue_badge (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_blue_badge_mobility_assessment.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_blue_badge_mobility_assessment.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('local-authority', 'occupational-therapy', 'primary-care', '')),
    automatic_eligibility VARCHAR(5) NOT NULL DEFAULT '' CHECK (automatic_eligibility IN ('yes', 'no', '')),
    walking_difficulty VARCHAR(40) NOT NULL DEFAULT '' CHECK (walking_difficulty IN ('none', 'mild-discomfort', 'considerable-difficulty-or-unable', '')),
    non_visible_disability VARCHAR(5) NOT NULL DEFAULT '' CHECK (non_visible_disability IN ('yes', 'no', '')),
    enduring_three_years VARCHAR(5) NOT NULL DEFAULT '' CHECK (enduring_three_years IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_blue_badge_patient_id ON united_kingdom_blue_badge_mobility_assessment.uk_blue_badge (patient_id);
CREATE INDEX idx_uk_blue_badge_clinician_id ON united_kingdom_blue_badge_mobility_assessment.uk_blue_badge (clinician_id);

CREATE TRIGGER trg_uk_blue_badge_updated_at
    BEFORE UPDATE ON united_kingdom_blue_badge_mobility_assessment.uk_blue_badge
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_blue_badge_mobility_assessment.set_updated_at();

COMMENT ON TABLE united_kingdom_blue_badge_mobility_assessment.uk_blue_badge IS 'UK Department for Transport Blue Badge mobility assessment record.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.automatic_eligibility IS 'Automatic Blue Badge entitlement.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.walking_difficulty IS 'Physical walking impairment tier.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.non_visible_disability IS 'Non-visible (hidden) disability journey risk.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.enduring_three_years IS 'Condition enduring >= 3 years.';
COMMENT ON COLUMN united_kingdom_blue_badge_mobility_assessment.uk_blue_badge.clinical_notes IS 'Mobility assessment notes.';
