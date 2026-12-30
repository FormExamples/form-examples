-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "wells_score_for_deep_vein_thrombosis_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "wells_score_for_deep_vein_thrombosis_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
