-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION lawton_iadl_scale.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
