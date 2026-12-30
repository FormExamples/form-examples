-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "model_for_end_stage_liver_disease_score_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "model_for_end_stage_liver_disease_score_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
