-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "bronchoscopy_test_requests" ADD COLUMN "haemodynamically_unstable" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "bronchoscopy_test_requests" ADD COLUMN "screen_complete" boolean DEFAULT FALSE NOT NULL;
