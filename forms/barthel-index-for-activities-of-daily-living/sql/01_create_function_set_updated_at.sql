-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION barthel_index_for_activities_of_daily_living.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
