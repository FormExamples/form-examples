-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "edinburgh_postnatal_depression_scale_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "edinburgh_postnatal_depression_scale_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
