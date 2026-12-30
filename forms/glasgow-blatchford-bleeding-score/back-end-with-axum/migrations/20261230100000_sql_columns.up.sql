-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "glasgow_blatchford_bleeding_score_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "glasgow_blatchford_bleeding_score_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
