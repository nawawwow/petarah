import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  admissionProfiles,
  assessmentSessions,
  consentLogs,
  dataRightRequests,
  getDb,
  orders,
  realityTestLogs,
  users,
} from "@/db";
import { requireAdultSession } from "@/lib/auth/session";
import { decryptField, generateTicketCode } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { Errors, handleApiError } from "@/lib/errors";

export async function GET() {
  try {
    const auth = await requireAdultSession();
    const db = getDb();
    const env = getServerEnv();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, auth.userId));
    if (!user) throw Errors.notFound();

    const [admissions, consents, assessments, orderRows, missions, requests] =
      await Promise.all([
        db
          .select()
          .from(admissionProfiles)
          .where(eq(admissionProfiles.userId, auth.userId)),
        db
          .select({
            consentType: consentLogs.consentType,
            consentVersion: consentLogs.consentVersion,
            acceptedAt: consentLogs.acceptedAt,
          })
          .from(consentLogs)
          .where(eq(consentLogs.userId, auth.userId)),
        db
          .select()
          .from(assessmentSessions)
          .where(eq(assessmentSessions.userId, auth.userId)),
        db
          .select({
            id: orders.id,
            provider: orders.provider,
            amountIdr: orders.amountIdr,
            status: orders.status,
            paidAt: orders.paidAt,
            createdAt: orders.createdAt,
          })
          .from(orders)
          .where(eq(orders.userId, auth.userId)),
        db
          .select()
          .from(realityTestLogs)
          .where(eq(realityTestLogs.userId, auth.userId)),
        db
          .select()
          .from(dataRightRequests)
          .where(eq(dataRightRequests.userId, auth.userId)),
      ]);

    const ticketCode = generateTicketCode("EXP");
    await db.insert(dataRightRequests).values({
      userId: auth.userId,
      ticketCode,
      type: "DATA_EXPORT",
      status: "COMPLETED",
      completedAt: new Date(),
    });

    const payload = {
      exported_at: new Date().toISOString(),
      ticket_code: ticketCode,
      legal_basis: "Permintaan Akses & Portabilitas Data Pribadi",
      account: {
        id: user.id,
        email: decryptField(user.emailEncrypted, env.PII_ENCRYPTION_KEY),
        date_of_birth: decryptField(user.dobEncrypted, env.PII_ENCRYPTION_KEY),
        cohort_segment: user.cohortSegment,
        status: user.status,
        created_at: user.createdAt,
      },
      admission_profile: admissions[0] ?? null,
      consents,
      assessment_sessions: assessments,
      orders: orderRows,
      reality_test_logs: missions.map((m) => ({
        id: m.id,
        item_id: m.itemId,
        pillar: m.pillar,
        mission_key: m.missionKey,
        status: m.status,
        reflection_note: m.reflectionEncrypted
          ? decryptField(m.reflectionEncrypted, env.PII_ENCRYPTION_KEY)
          : null,
        updated_at: m.updatedAt,
      })),
      data_right_requests: requests,
    };

    return NextResponse.json(payload, {
      headers: {
        "Content-Disposition": `attachment; filename="petarah-data-export-${auth.userId.slice(0, 8)}.json"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
