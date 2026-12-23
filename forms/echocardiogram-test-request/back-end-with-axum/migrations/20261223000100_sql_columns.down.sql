-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "echocardiogram_test_requests" DROP COLUMN "screen_complete";
ALTER TABLE "echocardiogram_test_requests" DROP COLUMN "acute_heart_failure";
ALTER TABLE "echocardiogram_test_requests" DROP COLUMN "severe_symptomatic_valve";
ALTER TABLE "echocardiogram_test_requests" DROP COLUMN "suspected_endocarditis";
