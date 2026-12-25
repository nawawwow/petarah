import { eq } from "drizzle-orm";
import {
  closeDb,
  getDb,
  occupations,
  programOccupationCrosswalk,
  studyPrograms,
} from "../index";
import { CROSSWALK_SEEDS } from "./data/crosswalk";
import { OCCUPATION_SEEDS } from "./data/occupations";
import { STUDY_PROGRAM_SEEDS } from "./data/study-programs";

export const DATASET_VERSION = "starter-v2026.12.1";

async function seed(): Promise<void> {
  const db = getDb();

  console.log(`Seeding Petarah dataset ${DATASET_VERSION}...`);

  for (const occ of OCCUPATION_SEEDS) {
    await db
      .insert(occupations)
      .values({
        code: occ.code,
        kbjiCode: occ.kbjiCode,
        onetSocCode: occ.onetSocCode,
        escoUri: occ.escoUri,
        titleId: occ.titleId,
        titleEn: occ.titleEn,
        riasecVec: occ.riasec,
        traitVec: occ.targetTraits,
        valuesVec: occ.workValues,
        wamProfile: occ.wamProfile,
        ateExposure: occ.ateExposure.toFixed(3),
        shieldP1: occ.shields.P1,
        shieldP2: occ.shields.P2,
        shieldP3: occ.shields.P3,
        shieldP4: occ.shields.P4,
        colRiCritical: occ.colRiCritical,
        demandOutlookScore: occ.demandOutlookScore.toFixed(2),
        localMedianPayIndex:
          occ.localMedianPayIndex === null
            ? null
            : occ.localMedianPayIndex.toFixed(2),
        skillsTags: [...occ.skillsTags],
        sourceRef: occ.sourceRef,
        dataUpdatedAt: occ.dataUpdatedAt,
      })
      .onConflictDoUpdate({
        target: occupations.code,
        set: {
          titleId: occ.titleId,
          titleEn: occ.titleEn,
          riasecVec: occ.riasec,
          traitVec: occ.targetTraits,
          valuesVec: occ.workValues,
          wamProfile: occ.wamProfile,
          ateExposure: occ.ateExposure.toFixed(3),
          shieldP1: occ.shields.P1,
          shieldP2: occ.shields.P2,
          shieldP3: occ.shields.P3,
          shieldP4: occ.shields.P4,
          colRiCritical: occ.colRiCritical,
          demandOutlookScore: occ.demandOutlookScore.toFixed(2),
          localMedianPayIndex:
            occ.localMedianPayIndex === null
              ? null
              : occ.localMedianPayIndex.toFixed(2),
          skillsTags: [...occ.skillsTags],
          sourceRef: occ.sourceRef,
          dataUpdatedAt: occ.dataUpdatedAt,
        },
      });
  }

  for (const prog of STUDY_PROGRAM_SEEDS) {
    await db
      .insert(studyPrograms)
      .values({
        code: prog.code,
        nameId: prog.nameId,
        degreeLevel: prog.degreeLevel,
        programFamily: prog.programFamily,
        academicWeights: prog.academicWeights,
        isTop10PopularNational: prog.isTop10PopularNational,
        typicalTuitionBand: prog.typicalTuitionBand,
        entryChannels: [...prog.entryChannels],
        sourceRef: prog.sourceRef,
        dataUpdatedAt: prog.dataUpdatedAt,
      })
      .onConflictDoUpdate({
        target: studyPrograms.code,
        set: {
          nameId: prog.nameId,
          degreeLevel: prog.degreeLevel,
          programFamily: prog.programFamily,
          academicWeights: prog.academicWeights,
          isTop10PopularNational: prog.isTop10PopularNational,
          typicalTuitionBand: prog.typicalTuitionBand,
          entryChannels: [...prog.entryChannels],
          sourceRef: prog.sourceRef,
          dataUpdatedAt: prog.dataUpdatedAt,
        },
      });
  }

  for (const edge of CROSSWALK_SEEDS) {
    const [progRow] = await db
      .select({ id: studyPrograms.id })
      .from(studyPrograms)
      .where(eq(studyPrograms.code, edge.studyProgramCode));
    const [occRow] = await db
      .select({ id: occupations.id })
      .from(occupations)
      .where(eq(occupations.code, edge.occupationCode));

    if (!progRow || !occRow) {
      throw new Error(
        `Invalid crosswalk seed edge: ${edge.studyProgramCode} -> ${edge.occupationCode}`,
      );
    }

    await db
      .insert(programOccupationCrosswalk)
      .values({
        studyProgramId: progRow.id,
        occupationId: occRow.id,
        relevanceWeight: edge.relevanceWeight.toFixed(3),
        notes: edge.notes,
        validatedBy: edge.validatedBy,
      })
      .onConflictDoUpdate({
        target: [
          programOccupationCrosswalk.studyProgramId,
          programOccupationCrosswalk.occupationId,
        ],
        set: {
          relevanceWeight: edge.relevanceWeight.toFixed(3),
          notes: edge.notes,
          validatedBy: edge.validatedBy,
        },
      });
  }

  console.log(
    `Seeded ${OCCUPATION_SEEDS.length} occupations, ${STUDY_PROGRAM_SEEDS.length} study programs, and ${CROSSWALK_SEEDS.length} crosswalk edges.`,
  );
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
