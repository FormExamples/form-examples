ALTER TABLE "lumbar_puncture_test_requests" DROP CONSTRAINT IF EXISTS "lumbar_puncture_test_requests_platelet_count_check";
ALTER TABLE "lumbar_puncture_test_requests" ADD CONSTRAINT "lumbar_puncture_test_requests_platelet_count_check" CHECK (platelet_count IS NULL OR platelet_count BETWEEN 0 AND 2000) NOT VALID;
