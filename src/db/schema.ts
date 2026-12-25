import {
  boolean,
  char,
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const cohortSegmentEnum = pgEnum("cohort_segment", [
  "GAP_YEAR_ADULT",
  "SMA_PHASE2",
]);

export const userStatusEnum = pgEnum("user_status", [
  "ACTIVE",
  "DELETING",
  "DELETED",
]);

export const consentTypeEnum = pgEnum("consent_type", [
  "UU_PDP_PASAL_20",
  "NON_CLINICAL_UU_23_2022",
]);

export const otpPurposeEnum = pgEnum("otp_purpose", [
  "LOGIN",
  "EXPORT",
  "DELETE",
]);

export const pathwayStatusEnum = pgEnum("pathway_status", [
  "GAP_YEAR",
  "YEAR1_UNDECIDED",
]);

export const schoolTypeEnum = pgEnum("school_type", [
  "SMA",
  "MA",
  "SMK",
  "MAK",
  "PAKET_C",
]);

export const budgetBandEnum = pgEnum("budget_band", [
  "LOW",
  "MID",
  "HIGH",
  "FLEXIBLE",
]);

export const assessmentStatusEnum = pgEnum("assessment_status", [
  "IN_PROGRESS",
  "COMPLETED",
]);

export const degreeLevelEnum = pgEnum("degree_level", [
  "S1",
  "D4",
  "D3",
  "CERT",
]);

export const slotTypeEnum = pgEnum("slot_type", [
  "PRIMARY_FIT",
  "ADJACENT_PIVOT",
  "LONG_TAIL",
]);

export const marketDataStatusEnum = pgEnum("market_data_status", [
  "FULL",
  "PARTIAL_NO_LOCAL_PAY",
]);

export const paymentProviderEnum = pgEnum("payment_provider", [
  "MOCK",
  "MIDTRANS",
  "XENDIT",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "PENDING",
  "PAID",
  "EXPIRED",
  "FAILED",
]);

export const realityTestPillarEnum = pgEnum("reality_test_pillar", [
  "EXPLORE",
  "EXPERIENCE",
  "THINK",
]);

export const realityTestStatusEnum = pgEnum("reality_test_status", [
  "TODO",
  "IN_PROGRESS",
  "DONE",
]);

export const dataRightRequestTypeEnum = pgEnum("data_right_request_type", [
  "AUTOMATED_PROFILING_OBJECTION",
  "DATA_EXPORT",
  "ACCOUNT_ERASURE",
]);

export const dataRightRequestStatusEnum = pgEnum("data_right_request_status", [
  "OPEN",
  "IN_PROGRESS",
  "COMPLETED",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    emailEncrypted: bytea("email_encrypted").notNull(),
    emailHash: char("email_hash", { length: 64 }).notNull(),
    dobEncrypted: bytea("dob_encrypted").notNull(),
    cohortSegment: cohortSegmentEnum("cohort_segment")
      .default("GAP_YEAR_ADULT")
      .notNull(),
    status: userStatusEnum("status").default("ACTIVE").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("users_email_hash_idx").on(t.emailHash)],
);

export const waitlistLeads = pgTable(
  "waitlist_leads",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    emailHash: char("email_hash", { length: 64 }).notNull(),
    emailEncrypted: bytea("email_encrypted").notNull(),
    interestPhase: text("interest_phase").default("PHASE2_SMA").notNull(),
    consentedAt: timestamp("consented_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("waitlist_leads_email_hash_idx").on(t.emailHash)],
);

export const consentLogs = pgTable(
  "consent_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    consentType: consentTypeEnum("consent_type").notNull(),
    consentVersion: text("consent_version").notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    ipHash: char("ip_hash", { length: 64 }).notNull(),
  },
  (t) => [index("consent_logs_user_id_idx").on(t.userId)],
);

export const otpChallenges = pgTable(
  "otp_challenges",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    emailHash: char("email_hash", { length: 64 }).notNull(),
    codeHash: char("code_hash", { length: 64 }).notNull(),
    purpose: otpPurposeEnum("purpose").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    attempts: integer("attempts").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("otp_challenges_email_purpose_idx").on(t.emailHash, t.purpose)],
);

/** Server-side revocable sessions supporting immediate logout and Pasal 16 erasure lock. */
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: char("token_hash", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("sessions_token_hash_idx").on(t.tokenHash),
    index("sessions_user_id_idx").on(t.userId),
  ],
);

export const admissionProfiles = pgTable(
  "admission_profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    pathwayStatus: pathwayStatusEnum("pathway_status").notNull(),
    schoolType: schoolTypeEnum("school_type").notNull(),
    graduationYear: integer("graduation_year").notNull(),
    passedSnbpPreviously: boolean("passed_snbp_previously").notNull(),
    budgetBand: budgetBandEnum("budget_band").notNull(),
    regionCode: text("region_code").notNull(),
    rulesYear: integer("rules_year").notNull(),
    snbtEligible: boolean("snbt_eligible").notNull(),
    eligibilityReasonCode: text("eligibility_reason_code").notNull(),
    allowedChannels: text("allowed_channels").array().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("admission_profiles_user_id_idx").on(t.userId)],
);

export const assessmentSessions = pgTable(
  "assessment_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: assessmentStatusEnum("status").default("IN_PROGRESS").notNull(),
    scoringVersion: text("scoring_version").default("2.0.0").notNull(),
    qualityFlags: text("quality_flags").array().default([]).notNull(),
    disclaimerAcceptedAt: timestamp("disclaimer_accepted_at", {
      withTimezone: true,
    }).notNull(),
    riasecJson: jsonb("riasec_json").$type<Record<string, unknown>>(),
    bigfiveJson: jsonb("bigfive_json").$type<Record<string, unknown>>(),
    valuesWamJson: jsonb("values_wam_json").$type<Record<string, unknown>>(),
    workValuesJson: jsonb("work_values_json").$type<Record<string, unknown>>(),
    wamJson: jsonb("wam_json").$type<Record<string, unknown>>(),
    adaptabilityJson: jsonb("adaptability_json").$type<
      Record<string, unknown>
    >(),
    academicsJson: jsonb("academics_json").$type<Record<string, unknown>>(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("assessment_sessions_user_id_idx").on(t.userId)],
);

export const occupations = pgTable(
  "occupations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(),
    kbjiCode: text("kbji_code"),
    onetSocCode: text("onet_soc_code"),
    escoUri: text("esco_uri"),
    titleId: text("title_id").notNull(),
    titleEn: text("title_en").notNull(),
    riasecVec: jsonb("riasec_vec").notNull(),
    traitVec: jsonb("trait_vec").notNull(),
    valuesVec: jsonb("values_vec").notNull(),
    wamProfile: jsonb("wam_profile").notNull(),
    ateExposure: numeric("ate_exposure", { precision: 4, scale: 3 }).notNull(),
    shieldP1: boolean("shield_p1").notNull(),
    shieldP2: boolean("shield_p2").notNull(),
    shieldP3: boolean("shield_p3").notNull(),
    shieldP4: boolean("shield_p4").notNull(),
    colRiCritical: boolean("col_ri_critical").notNull(),
    demandOutlookScore: numeric("demand_outlook_score", {
      precision: 5,
      scale: 2,
    }).notNull(),
    localMedianPayIndex: numeric("local_median_pay_index", {
      precision: 5,
      scale: 2,
    }),
    skillsTags: text("skills_tags").array().notNull(),
    sourceRef: text("source_ref").notNull(),
    dataUpdatedAt: date("data_updated_at").notNull(),
  },
  (t) => [uniqueIndex("occupations_code_idx").on(t.code)],
);

export const studyPrograms = pgTable(
  "study_programs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(),
    nameId: text("name_id").notNull(),
    degreeLevel: degreeLevelEnum("degree_level").notNull(),
    programFamily: text("program_family").notNull(),
    academicWeights: jsonb("academic_weights").notNull(),
    isTop10PopularNational: boolean("is_top10_popular_national").notNull(),
    typicalTuitionBand: budgetBandEnum("typical_tuition_band").notNull(),
    entryChannels: text("entry_channels").array().notNull(),
    sourceRef: text("source_ref").notNull(),
    dataUpdatedAt: date("data_updated_at").notNull(),
  },
  (t) => [uniqueIndex("study_programs_code_idx").on(t.code)],
);

export const programOccupationCrosswalk = pgTable(
  "program_occupation_crosswalk",
  {
    studyProgramId: uuid("study_program_id")
      .notNull()
      .references(() => studyPrograms.id, { onDelete: "cascade" }),
    occupationId: uuid("occupation_id")
      .notNull()
      .references(() => occupations.id, { onDelete: "cascade" }),
    relevanceWeight: numeric("relevance_weight", {
      precision: 4,
      scale: 3,
    }).notNull(),
    notes: text("notes"),
    validatedBy: text("validated_by").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.studyProgramId, t.occupationId] }),
    index("crosswalk_occupation_idx").on(t.occupationId),
  ],
);

export const recommendationSets = pgTable(
  "recommendation_sets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => assessmentSessions.id, { onDelete: "cascade" }),
    scoringVersion: text("scoring_version").notNull(),
    datasetVersion: text("dataset_version").notNull(),
    wamOverrideJson: jsonb("wam_override_json").$type<Record<
      string,
      number
    > | null>(),
    isHidden: boolean("is_hidden").default(false).notNull(),
    computedAt: timestamp("computed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("recommendation_sets_session_id_idx").on(t.sessionId)],
);

export const recommendationItems = pgTable(
  "recommendation_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    setId: uuid("set_id")
      .notNull()
      .references(() => recommendationSets.id, { onDelete: "cascade" }),
    rank: integer("rank").notNull(),
    slotType: slotTypeEnum("slot_type").notNull(),
    occupationId: uuid("occupation_id")
      .notNull()
      .references(() => occupations.id),
    studyProgramId: uuid("study_program_id")
      .notNull()
      .references(() => studyPrograms.id),
    totalScore: numeric("total_score", { precision: 5, scale: 2 }).notNull(),
    breakdownJson: jsonb("breakdown_json").notNull(),
    marketDataStatus: marketDataStatusEnum("market_data_status").notNull(),
    portfolioNote: text("portfolio_note"),
    isSaved: boolean("is_saved").default(false).notNull(),
    isUnlocked: boolean("is_unlocked").default(false).notNull(),
  },
  (t) => [index("recommendation_items_set_rank_idx").on(t.setId, t.rank)],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    sessionId: uuid("session_id").references(() => assessmentSessions.id, {
      onDelete: "set null",
    }),
    provider: paymentProviderEnum("provider").notNull(),
    providerRef: text("provider_ref").notNull(),
    amountIdr: integer("amount_idr").notNull(),
    status: orderStatusEnum("status").default("PENDING").notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("orders_provider_ref_idx").on(t.providerRef),
    index("orders_user_session_idx").on(t.userId, t.sessionId),
  ],
);

export const realityTestLogs = pgTable(
  "reality_test_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => recommendationItems.id, { onDelete: "cascade" }),
    pillar: realityTestPillarEnum("pillar").notNull(),
    missionKey: text("mission_key").notNull(),
    status: realityTestStatusEnum("status").default("TODO").notNull(),
    reflectionEncrypted: bytea("reflection_encrypted"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("reality_test_logs_user_status_idx").on(t.userId, t.status)],
);

export const dataRightRequests = pgTable(
  "data_right_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    ticketCode: text("ticket_code").notNull(),
    type: dataRightRequestTypeEnum("type").notNull(),
    status: dataRightRequestStatusEnum("status").default("OPEN").notNull(),
    details: text("details"),
    requestedAt: timestamp("requested_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("data_right_requests_ticket_idx").on(t.ticketCode)],
);
