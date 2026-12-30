-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION united_kingdom_notifiable_infectious_disease_report.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
