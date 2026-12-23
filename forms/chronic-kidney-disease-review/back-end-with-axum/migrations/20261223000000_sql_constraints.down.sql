-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "chronic_kidney_disease_review_grades" ALTER COLUMN "kdigo_risk_zone" SET NOT NULL;
ALTER TABLE "chronic_kidney_disease_review_grades" ALTER COLUMN "kdigo_risk_zone" SET DEFAULT '';
ALTER TABLE "chronic_kidney_disease_review_grades" ALTER COLUMN "albuminuria_category" SET NOT NULL;
ALTER TABLE "chronic_kidney_disease_review_grades" ALTER COLUMN "albuminuria_category" SET DEFAULT '';
ALTER TABLE "chronic_kidney_disease_review_grades" ALTER COLUMN "gfr_category" SET NOT NULL;
ALTER TABLE "chronic_kidney_disease_review_grades" ALTER COLUMN "gfr_category" SET DEFAULT '';
