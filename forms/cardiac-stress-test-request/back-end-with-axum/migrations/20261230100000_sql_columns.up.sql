-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cardiac_stress_test_request_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "cardiac_stress_test_request_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;
