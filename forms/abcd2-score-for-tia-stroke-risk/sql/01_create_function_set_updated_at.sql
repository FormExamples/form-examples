-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION abcd2_score_for_tia_stroke_risk.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
