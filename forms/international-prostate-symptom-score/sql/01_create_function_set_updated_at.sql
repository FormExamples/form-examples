-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION international_prostate_symptom_score.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
