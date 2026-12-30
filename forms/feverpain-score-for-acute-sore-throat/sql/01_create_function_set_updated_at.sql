-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION feverpain_score_for_acute_sore_throat.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
