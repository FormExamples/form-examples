-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION clinical_dehydration_scale_for_children.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
