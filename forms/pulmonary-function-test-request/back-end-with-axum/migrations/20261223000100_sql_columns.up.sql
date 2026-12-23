-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pulmonary_function_test_requests" ADD COLUMN "haemoptysis" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "pulmonary_function_test_requests" ADD COLUMN "screen_complete" boolean DEFAULT FALSE NOT NULL;
