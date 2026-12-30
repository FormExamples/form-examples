-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION asrs_v1_1_adult_adhd_screener.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
