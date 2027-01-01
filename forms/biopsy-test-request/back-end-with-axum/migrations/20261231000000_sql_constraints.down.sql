ALTER TABLE "biopsy_test_requests" DROP CONSTRAINT IF EXISTS "biopsy_test_requests_platelet_count_check";
ALTER TABLE "biopsy_test_requests" ADD CONSTRAINT "biopsy_test_requests_platelet_count_check" CHECK (platelet_count IS NULL OR platelet_count BETWEEN 0 AND 2000) NOT VALID;
