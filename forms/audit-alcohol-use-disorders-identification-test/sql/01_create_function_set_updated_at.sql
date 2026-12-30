-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION audit_alcohol_use_disorders_identification_test.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
