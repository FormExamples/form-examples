-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION apfel_score_for_postoperative_nausea_and_vomiting.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
