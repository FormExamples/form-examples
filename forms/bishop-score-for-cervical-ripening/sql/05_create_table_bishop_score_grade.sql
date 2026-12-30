-- Computed Bishop Score for Cervical Ripening grading result.

CREATE TABLE bishop_score_for_cervical_ripening.bishop_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    bishop_score_id UUID NOT NULL UNIQUE REFERENCES bishop_score_for_cervical_ripening.bishop_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('unfavourable-ripening-needed', 'intermediate', 'favourable-for-induction', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_bishop_score_grade_updated_at
    BEFORE UPDATE ON bishop_score_for_cervical_ripening.bishop_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION bishop_score_for_cervical_ripening.set_updated_at();

COMMENT ON TABLE bishop_score_for_cervical_ripening.bishop_score_grade IS 'Computed Bishop Score for Cervical Ripening grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.bishop_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.score IS 'Total Bishop Score (0-13).';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.risk_band IS 'Cervical favourability band.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.recommended_action IS 'Recommended induction method.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN bishop_score_for_cervical_ripening.bishop_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
