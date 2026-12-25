import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { dataRightRequests, getDb, users } from "@/db";
import {
  clearSessionCookie,
  requireAdultSession,
  revokeAllUserSessions,
} from "@/lib/auth/session";
import { APP_CONFIG } from "@/lib/config";
import { generateTicketCode } from "@/lib/crypto";
import { handleApiError } from "@/lib/errors";

export async function POST() {
  try {
    const auth = await requireAdultSession();
    const db = getDb();
    const ticketCode = generateTicketCode("DEL");

    await db
      .update(users)
      .set({ status: "DELETING" })
      .where(eq(users.id, auth.userId));

    await revokeAllUserSessions(auth.userId);

    await db.insert(dataRightRequests).values({
      userId: auth.userId,
      ticketCode,
      type: "ACCOUNT_ERASURE",
      status: "IN_PROGRESS",
      details: `Scheduled hard erasure within ${APP_CONFIG.erasureSlaBusinessDays} business days.`,
    });

    const response = NextResponse.json(
      {
        ticket_code: ticketCode,
        status: "DELETING",
        sla_business_days: APP_CONFIG.erasureSlaBusinessDays,
        message:
          "Akun telah dikunci dan seluruh sesi dicabut. Data pribadi dijadwalkan dihapus permanen maksimal 7 hari kerja sesuai UU PDP Pasal 16.",
      },
      { status: 202 },
    );
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
