-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION heart_score_for_major_cardiac_events.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
