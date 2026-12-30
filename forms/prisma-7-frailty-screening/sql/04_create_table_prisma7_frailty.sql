-- Main PRISMA-7 Frailty Screening Tool record.

CREATE TABLE prisma_7_frailty_screening.prisma7_frailty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES prisma_7_frailty_screening.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES prisma_7_frailty_screening.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'geriatrics', 'emergency', 'community', '')),
    age_over_85 VARCHAR(5) NOT NULL DEFAULT '' CHECK (age_over_85 IN ('yes', 'no', '')),
    male_sex VARCHAR(5) NOT NULL DEFAULT '' CHECK (male_sex IN ('yes', 'no', '')),
    health_limits_activities VARCHAR(5) NOT NULL DEFAULT '' CHECK (health_limits_activities IN ('yes', 'no', '')),
    need_regular_help VARCHAR(5) NOT NULL DEFAULT '' CHECK (need_regular_help IN ('yes', 'no', '')),
    health_requires_staying_home VARCHAR(5) NOT NULL DEFAULT '' CHECK (health_requires_staying_home IN ('yes', 'no', '')),
    can_count_on_someone VARCHAR(5) NOT NULL DEFAULT '' CHECK (can_count_on_someone IN ('yes', 'no', '')),
    uses_mobility_aid VARCHAR(5) NOT NULL DEFAULT '' CHECK (uses_mobility_aid IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_prisma7_frailty_patient_id ON prisma_7_frailty_screening.prisma7_frailty (patient_id);
CREATE INDEX idx_prisma7_frailty_clinician_id ON prisma_7_frailty_screening.prisma7_frailty (clinician_id);

CREATE TRIGGER trg_prisma7_frailty_updated_at
    BEFORE UPDATE ON prisma_7_frailty_screening.prisma7_frailty
    FOR EACH ROW
    EXECUTE FUNCTION prisma_7_frailty_screening.set_updated_at();

COMMENT ON TABLE prisma_7_frailty_screening.prisma7_frailty IS 'PRISMA-7 older-adult frailty screening record.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.age_over_85 IS 'Age over 85 years.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.male_sex IS 'Male sex.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.health_limits_activities IS 'Health problems limiting activities.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.need_regular_help IS 'Needs regular help from someone.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.health_requires_staying_home IS 'Health problems requiring staying at home.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.can_count_on_someone IS 'Can count on someone close in case of need.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.uses_mobility_aid IS 'Regularly uses stick, walker, or wheelchair.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty.clinical_notes IS 'Frailty notes.';
