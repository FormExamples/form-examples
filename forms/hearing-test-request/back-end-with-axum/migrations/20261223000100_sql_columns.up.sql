-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "hearing_test_requests" ADD COLUMN "screen_complete" boolean DEFAULT FALSE NOT NULL;
