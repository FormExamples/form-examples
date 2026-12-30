CREATE TABLE IF NOT EXISTS "adult_safeguarding_referral_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "adult_safeguarding_referral_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_adult_safeguarding_referral_grades_parent" FOREIGN KEY ("adult_safeguarding_referral_id") REFERENCES "adult_safeguarding_referrals" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE adult_safeguarding_referral_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();
