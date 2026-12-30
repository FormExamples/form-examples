-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION geriatric_depression_scale_15.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
