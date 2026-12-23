-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "grades" ADD COLUMN "gaf_rationale" text DEFAULT '' NOT NULL;
