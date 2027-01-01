ALTER TABLE "abpi_dopplers" DROP CONSTRAINT IF EXISTS "abpi_dopplers_right_brachial_mm_hg_check";
ALTER TABLE "abpi_dopplers" DROP CONSTRAINT IF EXISTS "abpi_dopplers_left_brachial_mm_hg_check";
ALTER TABLE "abpi_dopplers" ADD CONSTRAINT "abpi_dopplers_left_brachial_mm_hg_check" CHECK (left_brachial_mm_hg IS NULL OR left_brachial_mm_hg BETWEEN 50 AND 260) NOT VALID;
ALTER TABLE "abpi_dopplers" ADD CONSTRAINT "abpi_dopplers_right_brachial_mm_hg_check" CHECK (right_brachial_mm_hg IS NULL OR right_brachial_mm_hg BETWEEN 50 AND 260) NOT VALID;
