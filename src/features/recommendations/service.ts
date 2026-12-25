import { and, asc, eq } from "drizzle-orm";
import {
  admissionProfiles,
  assessmentSessions,
  getDb,
  occupations,
  orders,
  programOccupationCrosswalk,
  recommendationItems,
  recommendationSets,
  studyPrograms,
} from "@/db";
import type { AllowedChannel } from "@/features/admissions/rules/2027";
import {
  aggregateAcademics,
  aggregateBigFive,
  aggregateRiasec,
  aggregateWorkValuesAndWam,
} from "@/features/assessment/aggregate";
import {
  mapCrosswalkRow,
  mapOccupationRow,
  mapStudyProgramRow,
} from "@/features/recommendations/mapper";
import { APP_CONFIG } from "@/lib/config";
import { Errors } from "@/lib/errors";
import {
  scorePathways,
  type PortfolioResult,
  type QualityFlag,
  type StudentProfile,
  type WamWeights,
} from "@/lib/scoring";

export async function isSessionPaid(
  userId: string,
  sessionId: string,
): Promise<boolean> {
  const db = getDb();
  const [paidOrder] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.userId, userId),
        eq(orders.sessionId, sessionId),
        eq(orders.status, "PAID"),
      ),
    )
    .limit(1);
  return Boolean(paidOrder);
}

export async function buildStudentProfileFromDb(
  userId: string,
  sessionId: string,
  wamOverride?: WamWeights,
): Promise<{ profile: StudentProfile; session: typeof assessmentSessions.$inferSelect }> {
  const db = getDb();

  const [session] = await db
    .select()
    .from(assessmentSessions)
    .where(
      and(
        eq(assessmentSessions.id, sessionId),
        eq(assessmentSessions.userId, userId),
      ),
    );

  if (!session) {
    throw Errors.notFound("Sesi asesmen tidak ditemukan.");
  }

  const [admission] = await db
    .select()
    .from(admissionProfiles)
    .where(eq(admissionProfiles.userId, userId));

  if (!admission) {
    throw Errors.badRequest(
      "Lengkapi profil kelayakan SNPMB 2027 terlebih dahulu sebelum menghitung rekomendasi.",
      "ADMISSION_PROFILE_REQUIRED",
    );
  }

  const riasecRaw = (session.riasecJson?.answers ?? {}) as Record<string, number>;
  const bigFiveRaw = (session.bigfiveJson?.answers ?? {}) as Record<string, number>;
  const legacyValuesPayload = (session.valuesWamJson?.answers ?? {}) as {
    workValues?: Record<string, number>;
    wamWeights?: WamWeights;
  };
  const workValuesAnswers = (session.workValuesJson?.answers ??
    legacyValuesPayload.workValues ??
    {}) as Record<string, number>;
  const wamPayload = (session.wamJson?.answers ?? {}) as {
    wamWeights?: WamWeights;
    wamPoints?: { wealthPoints: number; autonomyPoints: number; meaningPoints: number };
  };
  const resolvedWamWeights: WamWeights | undefined = wamPayload.wamPoints
    ? {
        wealthW: wamPayload.wamPoints.wealthPoints * 10,
        autonomyW: wamPayload.wamPoints.autonomyPoints * 10,
        meaningW: wamPayload.wamPoints.meaningPoints * 10,
      }
    : (wamPayload.wamWeights ?? legacyValuesPayload.wamWeights);

  const academicsRaw = (session.academicsJson?.answers ?? {}) as Record<
    string,
    number
  >;

  const { workValues, wamWeights } = aggregateWorkValuesAndWam({
    workValues: workValuesAnswers,
    wamWeights: resolvedWamWeights,
  });

  const profile: StudentProfile = {
    pathwayStatus: admission.pathwayStatus,
    schoolType: admission.schoolType,
    budgetBand: admission.budgetBand,
    eligibility: {
      snbtEligible: admission.snbtEligible,
      allowedChannels: admission.allowedChannels as AllowedChannel[],
    },
    riasec: aggregateRiasec(riasecRaw),
    bigFive: aggregateBigFive(bigFiveRaw),
    workValues,
    wamWeights: wamOverride ?? wamWeights,
    academics: aggregateAcademics(academicsRaw),
    qualityFlags: session.qualityFlags as QualityFlag[],
  };

  return { profile, session };
}

export async function runScoringCatalog(
  profile: StudentProfile,
): Promise<PortfolioResult> {
  const db = getDb();
  const [occRows, progRows, edgeRows] = await Promise.all([
    db.select().from(occupations).orderBy(asc(occupations.code)),
    db.select().from(studyPrograms).orderBy(asc(studyPrograms.code)),
    db.select().from(programOccupationCrosswalk),
  ]);

  if (occRows.length < 5 || progRows.length < 5) {
    throw Errors.badRequest(
      "Dataset katalog belum lengkap. Jalankan `npm run db:seed` terlebih dahulu.",
      "DATASET_EMPTY",
    );
  }

  const mappedOccs = occRows.map(mapOccupationRow);
  const mappedProgs = progRows.map(mapStudyProgramRow);
  const mappedEdges = edgeRows.map(mapCrosswalkRow);

  return scorePathways(profile, mappedOccs, mappedProgs, {
    scoringVersion: APP_CONFIG.scoringVersion,
    crosswalk: mappedEdges,
  });
}

export async function persistRecommendationSet(
  userId: string,
  sessionId: string,
  result: PortfolioResult,
) {
  const db = getDb();
  const paid = await isSessionPaid(userId, sessionId);

  return db.transaction(async (tx) => {
    await tx
      .update(assessmentSessions)
      .set({ status: "COMPLETED", completedAt: new Date(), updatedAt: new Date() })
      .where(eq(assessmentSessions.id, sessionId));

    const [recSet] = await tx
      .insert(recommendationSets)
      .values({
        sessionId,
        scoringVersion: result.scoringVersion,
        datasetVersion: APP_CONFIG.datasetVersion,
        isHidden: false,
        computedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: recommendationSets.sessionId,
        set: {
          scoringVersion: result.scoringVersion,
          datasetVersion: APP_CONFIG.datasetVersion,
          computedAt: new Date(),
        },
      })
      .returning();

    await tx
      .delete(recommendationItems)
      .where(eq(recommendationItems.setId, recSet.id));

    const insertedItems = await tx
      .insert(recommendationItems)
      .values(
        result.items.map((item) => ({
          setId: recSet.id,
          rank: item.rank,
          slotType: item.slotType,
          occupationId: item.occupation.id,
          studyProgramId: item.studyProgram.id,
          totalScore: item.totalScore.toFixed(2),
          breakdownJson: {
            ...item.breakdown,
            ai_band_code: item.aiResilience.bandCode,
            ai_band_label_id: item.aiResilience.bandLabelId,
            effective_exposure: item.aiResilience.effectiveExposure,
          },
          marketDataStatus: item.marketDataStatus,
          portfolioNote: item.portfolioNote,
          isSaved: false,
          isUnlocked: item.rank === 1 || paid,
        })),
      )
      .returning();

    return { recSet, insertedItems, paid };
  });
}

export async function fetchFormattedPortfolio(
  userId: string,
  sessionId: string,
) {
  const db = getDb();
  const [session] = await db
    .select()
    .from(assessmentSessions)
    .where(
      and(
        eq(assessmentSessions.id, sessionId),
        eq(assessmentSessions.userId, userId),
      ),
    );
  if (!session) throw Errors.notFound("Sesi asesmen tidak ditemukan.");

  const [recSet] = await db
    .select()
    .from(recommendationSets)
    .where(eq(recommendationSets.sessionId, sessionId));
  if (!recSet) throw Errors.notFound("Rekomendasi belum dihitung untuk sesi ini.");

  const rows = await db
    .select({
      item: recommendationItems,
      occupation: occupations,
      program: studyPrograms,
    })
    .from(recommendationItems)
    .innerJoin(occupations, eq(recommendationItems.occupationId, occupations.id))
    .innerJoin(
      studyPrograms,
      eq(recommendationItems.studyProgramId, studyPrograms.id),
    )
    .where(eq(recommendationItems.setId, recSet.id))
    .orderBy(asc(recommendationItems.rank));

  const paid = await isSessionPaid(userId, sessionId);

  return {
    set_id: recSet.id,
    scoring_version: recSet.scoringVersion,
    dataset_version: recSet.datasetVersion,
    is_hidden: recSet.isHidden,
    is_paid: paid,
    confidence_level: session.qualityFlags.length > 0 ? "LOW" : "HIGH",
    quality_flags: session.qualityFlags,
    items: rows.map(({ item, occupation, program }) => {
      const unlocked = item.isUnlocked || item.rank === 1 || paid;
      if (recSet.isHidden) {
        return {
          item_id: item.id,
          rank: item.rank,
          slot_type: item.slotType,
          is_unlocked: unlocked,
          is_saved: item.isSaved,
          portfolio_note: item.portfolioNote,
          hidden_by_objection: true,
        };
      }
      if (!unlocked) {
        return {
          item_id: item.id,
          rank: item.rank,
          slot_type: item.slotType,
          is_unlocked: false,
          is_saved: false,
          portfolio_note: item.portfolioNote,
          study_program: {
            degree_level: program.degreeLevel,
            is_top10_popular_national: program.isTop10PopularNational,
          },
        };
      }

      const breakdown = item.breakdownJson as Record<string, unknown>;
      return {
        item_id: item.id,
        rank: item.rank,
        slot_type: item.slotType,
        is_unlocked: true,
        is_saved: item.isSaved,
        portfolio_note: item.portfolioNote,
        total_score: Number(item.totalScore),
        breakdown: {
          riasec: breakdown.riasec,
          abilityTrait: breakdown.abilityTrait,
          valuesWam: breakdown.valuesWam,
          market: breakdown.market,
          aiResilience: breakdown.aiResilience,
          feasibility: breakdown.feasibility,
        },
        occupation: {
          title_id: occupation.titleId,
          kbji_code: occupation.kbjiCode,
          onet_soc_code: occupation.onetSocCode,
          ai_exposure_band: breakdown.ai_band_code,
          ai_band_label_id: breakdown.ai_band_label_id,
          effective_exposure: breakdown.effective_exposure,
          shields: {
            P1: occupation.shieldP1,
            P2: occupation.shieldP2,
            P3: occupation.shieldP3,
            P4: occupation.shieldP4,
          },
          col_ri_critical: occupation.colRiCritical,
        },
        study_program: {
          name_id: program.nameId,
          degree_level: program.degreeLevel,
          typical_tuition_band: program.typicalTuitionBand,
          entry_channels: program.entryChannels,
          is_top10_popular_national: program.isTop10PopularNational,
        },
        market_data_status: item.marketDataStatus,
        sources: [occupation.sourceRef, program.sourceRef],
        data_updated_at: occupation.dataUpdatedAt,
      };
    }),
  };
}
