-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION simplified_pesi_score_for_pulmonary_embolism.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
