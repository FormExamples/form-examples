-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "ambulatory_blood_pressure_test_requests" ADD COLUMN "screen_complete" boolean DEFAULT FALSE NOT NULL;
