CREATE TYPE "public"."assessment_status" AS ENUM('IN_PROGRESS', 'COMPLETED');--> statement-breakpoint
CREATE TYPE "public"."budget_band" AS ENUM('LOW', 'MID', 'HIGH', 'FLEXIBLE');--> statement-breakpoint
CREATE TYPE "public"."cohort_segment" AS ENUM('GAP_YEAR_ADULT', 'SMA_PHASE2');--> statement-breakpoint
CREATE TYPE "public"."consent_type" AS ENUM('UU_PDP_PASAL_20', 'NON_CLINICAL_UU_23_2022');--> statement-breakpoint
CREATE TYPE "public"."data_right_request_status" AS ENUM('OPEN', 'IN_PROGRESS', 'COMPLETED');--> statement-breakpoint
CREATE TYPE "public"."data_right_request_type" AS ENUM('AUTOMATED_PROFILING_OBJECTION', 'DATA_EXPORT', 'ACCOUNT_ERASURE');--> statement-breakpoint
CREATE TYPE "public"."degree_level" AS ENUM('S1', 'D4', 'D3', 'CERT');--> statement-breakpoint
CREATE TYPE "public"."market_data_status" AS ENUM('FULL', 'PARTIAL_NO_LOCAL_PAY');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('PENDING', 'PAID', 'EXPIRED', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."otp_purpose" AS ENUM('LOGIN', 'EXPORT', 'DELETE');--> statement-breakpoint
CREATE TYPE "public"."pathway_status" AS ENUM('GAP_YEAR', 'YEAR1_UNDECIDED');--> statement-breakpoint
CREATE TYPE "public"."payment_provider" AS ENUM('MOCK', 'MIDTRANS', 'XENDIT');--> statement-breakpoint
CREATE TYPE "public"."reality_test_pillar" AS ENUM('EXPLORE', 'EXPERIENCE', 'THINK');--> statement-breakpoint
CREATE TYPE "public"."reality_test_status" AS ENUM('TODO', 'IN_PROGRESS', 'DONE');--> statement-breakpoint
CREATE TYPE "public"."school_type" AS ENUM('SMA', 'MA', 'SMK', 'MAK', 'PAKET_C');--> statement-breakpoint
CREATE TYPE "public"."slot_type" AS ENUM('PRIMARY_FIT', 'ADJACENT_PIVOT', 'LONG_TAIL');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('ACTIVE', 'DELETING', 'DELETED');--> statement-breakpoint
CREATE TABLE "admission_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"pathway_status" "pathway_status" NOT NULL,
	"school_type" "school_type" NOT NULL,
	"graduation_year" integer NOT NULL,
	"passed_snbp_previously" boolean NOT NULL,
	"budget_band" "budget_band" NOT NULL,
	"region_code" text NOT NULL,
	"rules_year" integer NOT NULL,
	"snbt_eligible" boolean NOT NULL,
	"eligibility_reason_code" text NOT NULL,
	"allowed_channels" text[] NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assessment_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "assessment_status" DEFAULT 'IN_PROGRESS' NOT NULL,
	"scoring_version" text DEFAULT '2.0.0' NOT NULL,
	"quality_flags" text[] DEFAULT '{}' NOT NULL,
	"disclaimer_accepted_at" timestamp with time zone NOT NULL,
	"riasec_json" jsonb,
	"bigfive_json" jsonb,
	"values_wam_json" jsonb,
	"adaptability_json" jsonb,
	"academics_json" jsonb,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consent_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"consent_type" "consent_type" NOT NULL,
	"consent_version" text NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_hash" char(64) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "data_right_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"ticket_code" text NOT NULL,
	"type" "data_right_request_type" NOT NULL,
	"status" "data_right_request_status" DEFAULT 'OPEN' NOT NULL,
	"details" text,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "occupations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"kbji_code" text,
	"onet_soc_code" text,
	"esco_uri" text,
	"title_id" text NOT NULL,
	"title_en" text NOT NULL,
	"riasec_vec" jsonb NOT NULL,
	"trait_vec" jsonb NOT NULL,
	"values_vec" jsonb NOT NULL,
	"wam_profile" jsonb NOT NULL,
	"ate_exposure" numeric(4, 3) NOT NULL,
	"shield_p1" boolean NOT NULL,
	"shield_p2" boolean NOT NULL,
	"shield_p3" boolean NOT NULL,
	"shield_p4" boolean NOT NULL,
	"col_ri_critical" boolean NOT NULL,
	"demand_outlook_score" numeric(5, 2) NOT NULL,
	"local_median_pay_index" numeric(5, 2),
	"skills_tags" text[] NOT NULL,
	"source_ref" text NOT NULL,
	"data_updated_at" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"session_id" uuid,
	"provider" "payment_provider" NOT NULL,
	"provider_ref" text NOT NULL,
	"amount_idr" integer NOT NULL,
	"status" "order_status" DEFAULT 'PENDING' NOT NULL,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "otp_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email_hash" char(64) NOT NULL,
	"code_hash" char(64) NOT NULL,
	"purpose" "otp_purpose" NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "program_occupation_crosswalk" (
	"study_program_id" uuid NOT NULL,
	"occupation_id" uuid NOT NULL,
	"relevance_weight" numeric(4, 3) NOT NULL,
	"notes" text,
	"validated_by" text NOT NULL,
	CONSTRAINT "program_occupation_crosswalk_study_program_id_occupation_id_pk" PRIMARY KEY("study_program_id","occupation_id")
);
--> statement-breakpoint
CREATE TABLE "reality_test_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"pillar" reality_test_pillar NOT NULL,
	"mission_key" text NOT NULL,
	"status" reality_test_status DEFAULT 'TODO' NOT NULL,
	"reflection_encrypted" "bytea",
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recommendation_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"set_id" uuid NOT NULL,
	"rank" integer NOT NULL,
	"slot_type" "slot_type" NOT NULL,
	"occupation_id" uuid NOT NULL,
	"study_program_id" uuid NOT NULL,
	"total_score" numeric(5, 2) NOT NULL,
	"breakdown_json" jsonb NOT NULL,
	"market_data_status" "market_data_status" NOT NULL,
	"portfolio_note" text,
	"is_saved" boolean DEFAULT false NOT NULL,
	"is_unlocked" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recommendation_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"scoring_version" text NOT NULL,
	"dataset_version" text NOT NULL,
	"wam_override_json" jsonb,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"computed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" char(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "study_programs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name_id" text NOT NULL,
	"degree_level" "degree_level" NOT NULL,
	"program_family" text NOT NULL,
	"academic_weights" jsonb NOT NULL,
	"is_top10_popular_national" boolean NOT NULL,
	"typical_tuition_band" "budget_band" NOT NULL,
	"entry_channels" text[] NOT NULL,
	"source_ref" text NOT NULL,
	"data_updated_at" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email_encrypted" "bytea" NOT NULL,
	"email_hash" char(64) NOT NULL,
	"dob_encrypted" "bytea" NOT NULL,
	"cohort_segment" "cohort_segment" DEFAULT 'GAP_YEAR_ADULT' NOT NULL,
	"status" "user_status" DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "waitlist_leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email_hash" char(64) NOT NULL,
	"email_encrypted" "bytea" NOT NULL,
	"interest_phase" text DEFAULT 'PHASE2_SMA' NOT NULL,
	"consented_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "admission_profiles" ADD CONSTRAINT "admission_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_sessions" ADD CONSTRAINT "assessment_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_logs" ADD CONSTRAINT "consent_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_right_requests" ADD CONSTRAINT "data_right_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_session_id_assessment_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."assessment_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "program_occupation_crosswalk" ADD CONSTRAINT "program_occupation_crosswalk_study_program_id_study_programs_id_fk" FOREIGN KEY ("study_program_id") REFERENCES "public"."study_programs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "program_occupation_crosswalk" ADD CONSTRAINT "program_occupation_crosswalk_occupation_id_occupations_id_fk" FOREIGN KEY ("occupation_id") REFERENCES "public"."occupations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reality_test_logs" ADD CONSTRAINT "reality_test_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reality_test_logs" ADD CONSTRAINT "reality_test_logs_item_id_recommendation_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."recommendation_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendation_items" ADD CONSTRAINT "recommendation_items_set_id_recommendation_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."recommendation_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendation_items" ADD CONSTRAINT "recommendation_items_occupation_id_occupations_id_fk" FOREIGN KEY ("occupation_id") REFERENCES "public"."occupations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendation_items" ADD CONSTRAINT "recommendation_items_study_program_id_study_programs_id_fk" FOREIGN KEY ("study_program_id") REFERENCES "public"."study_programs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendation_sets" ADD CONSTRAINT "recommendation_sets_session_id_assessment_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."assessment_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "admission_profiles_user_id_idx" ON "admission_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "assessment_sessions_user_id_idx" ON "assessment_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "consent_logs_user_id_idx" ON "consent_logs" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "data_right_requests_ticket_idx" ON "data_right_requests" USING btree ("ticket_code");--> statement-breakpoint
CREATE UNIQUE INDEX "occupations_code_idx" ON "occupations" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "orders_provider_ref_idx" ON "orders" USING btree ("provider_ref");--> statement-breakpoint
CREATE INDEX "orders_user_session_idx" ON "orders" USING btree ("user_id","session_id");--> statement-breakpoint
CREATE INDEX "otp_challenges_email_purpose_idx" ON "otp_challenges" USING btree ("email_hash","purpose");--> statement-breakpoint
CREATE INDEX "crosswalk_occupation_idx" ON "program_occupation_crosswalk" USING btree ("occupation_id");--> statement-breakpoint
CREATE INDEX "reality_test_logs_user_status_idx" ON "reality_test_logs" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "recommendation_items_set_rank_idx" ON "recommendation_items" USING btree ("set_id","rank");--> statement-breakpoint
CREATE UNIQUE INDEX "recommendation_sets_session_id_idx" ON "recommendation_sets" USING btree ("session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_token_hash_idx" ON "sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "study_programs_code_idx" ON "study_programs" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_hash_idx" ON "users" USING btree ("email_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "waitlist_leads_email_hash_idx" ON "waitlist_leads" USING btree ("email_hash");