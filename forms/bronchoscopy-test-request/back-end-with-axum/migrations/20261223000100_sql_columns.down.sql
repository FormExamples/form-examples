-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "bronchoscopy_test_requests" DROP COLUMN "screen_complete";
ALTER TABLE "bronchoscopy_test_requests" DROP COLUMN "haemodynamically_unstable";
