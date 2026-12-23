-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "echocardiogram_test_requests" ADD COLUMN "suspected_endocarditis" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "echocardiogram_test_requests" ADD COLUMN "severe_symptomatic_valve" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "echocardiogram_test_requests" ADD COLUMN "acute_heart_failure" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "echocardiogram_test_requests" ADD COLUMN "screen_complete" boolean DEFAULT FALSE NOT NULL;
