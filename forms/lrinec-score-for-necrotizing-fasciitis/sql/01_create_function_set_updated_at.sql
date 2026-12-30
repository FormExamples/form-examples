-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION lrinec_score_for_necrotizing_fasciitis.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
