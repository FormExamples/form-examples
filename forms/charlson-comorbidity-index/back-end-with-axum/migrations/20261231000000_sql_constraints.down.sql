ALTER TABLE "charlson_ccis" DROP CONSTRAINT IF EXISTS "charlson_ccis_cva_dementia_copd_check";
ALTER TABLE "charlson_ccis" ADD CONSTRAINT "charlson_ccis_cva_dementia_copd_check" CHECK (cva_dementia_copd IN ('0', '1', '2', '3-plus', '')) NOT VALID;
