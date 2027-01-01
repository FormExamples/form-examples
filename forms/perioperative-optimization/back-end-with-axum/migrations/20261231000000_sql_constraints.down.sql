ALTER TABLE "perioperative_optimizations" DROP CONSTRAINT IF EXISTS "perioperative_optimizations_ejection_fraction_percent_check";
ALTER TABLE "perioperative_optimizations" DROP CONSTRAINT IF EXISTS "perioperative_optimizations_systolic_bp_check";
ALTER TABLE "perioperative_optimizations" ADD CONSTRAINT "perioperative_optimizations_systolic_bp_check" CHECK (systolic_bp IS NULL OR systolic_bp BETWEEN 50 AND 300) NOT VALID;
ALTER TABLE "perioperative_optimizations" ADD CONSTRAINT "perioperative_optimizations_ejection_fraction_percent_check" CHECK (ejection_fraction_percent IS NULL OR ejection_fraction_percent BETWEEN 5 AND 80) NOT VALID;
