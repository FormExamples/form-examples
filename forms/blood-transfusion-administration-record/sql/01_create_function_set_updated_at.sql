-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION blood_transfusion_administration_record.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
