-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION pressure_ulcer_staging_and_push_tool.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
