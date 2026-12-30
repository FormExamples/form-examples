-- Computed PRISMA-7 Frailty Screening Tool grading result.

CREATE TABLE prisma_7_frailty_screening.prisma7_frailty_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    prisma7_frailty_id UUID NOT NULL UNIQUE REFERENCES prisma_7_frailty_screening.prisma7_frailty(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('negative-frailty-screen', 'positive-frailty-screen', 'high-frailty-cga-urgent', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_prisma7_frailty_grade_updated_at
    BEFORE UPDATE ON prisma_7_frailty_screening.prisma7_frailty_grade
    FOR EACH ROW
    EXECUTE FUNCTION prisma_7_frailty_screening.set_updated_at();

COMMENT ON TABLE prisma_7_frailty_screening.prisma7_frailty_grade IS 'Computed PRISMA-7 Frailty Screening Tool grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.prisma7_frailty_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.score IS 'Total PRISMA-7 score (0-7).';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.risk_band IS 'PRISMA-7 frailty band.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.recommended_action IS 'Recommended frailty pathway.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN prisma_7_frailty_screening.prisma7_frailty_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
