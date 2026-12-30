-- Computed United States POLST — Portable Medical Orders grading result.

CREATE TABLE united_states_polst_portable_medical_orders.us_polst_order_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    us_polst_order_id UUID NOT NULL UNIQUE REFERENCES united_states_polst_portable_medical_orders.us_polst_order(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('valid-full-code', 'valid-dnr-order', 'invalid-conflict-or-unsigned', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_us_polst_order_grade_updated_at
    BEFORE UPDATE ON united_states_polst_portable_medical_orders.us_polst_order_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_states_polst_portable_medical_orders.set_updated_at();

COMMENT ON TABLE united_states_polst_portable_medical_orders.us_polst_order_grade IS 'Computed United States POLST — Portable Medical Orders grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.us_polst_order_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.score IS 'Validation status code (0=full code, 1=DNR, 2=invalid).';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.risk_band IS 'POLST validity classification.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.recommended_action IS 'Recommended POLST action.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_states_polst_portable_medical_orders.us_polst_order_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';
