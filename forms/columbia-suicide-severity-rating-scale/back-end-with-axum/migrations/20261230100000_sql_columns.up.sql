-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "columbia_suicide_severity_rating_scale_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "columbia_suicide_severity_rating_scale_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
