-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
