-- Computed FeverPAIN Score for Acute Sore Throat grading result.

CREATE TABLE feverpain_score_for_acute_sore_throat.feverpain_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    feverpain_score_id UUID NOT NULL UNIQUE REFERENCES feverpain_score_for_acute_sore_throat.feverpain_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-likelihood-no-antibiotic', 'intermediate-backup-antibiotic', 'high-likelihood-immediate-or-backup-abx', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_feverpain_score_grade_updated_at
    BEFORE UPDATE ON feverpain_score_for_acute_sore_throat.feverpain_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION feverpain_score_for_acute_sore_throat.set_updated_at();

COMMENT ON TABLE feverpain_score_for_acute_sore_throat.feverpain_score_grade IS 'Computed FeverPAIN Score for Acute Sore Throat grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.feverpain_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.score IS 'FeverPAIN score (0-5).';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.risk_band IS 'FeverPAIN prescribing band.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.recommended_action IS 'Recommended NICE NG84 action.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN feverpain_score_for_acute_sore_throat.feverpain_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
