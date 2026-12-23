-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cardiac_stress_test_requests" ADD COLUMN "screen_complete" boolean DEFAULT FALSE NOT NULL;
