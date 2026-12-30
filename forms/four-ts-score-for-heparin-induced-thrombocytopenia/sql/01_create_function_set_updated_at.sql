-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION four_ts_score_for_heparin_induced_thrombocytopenia.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
