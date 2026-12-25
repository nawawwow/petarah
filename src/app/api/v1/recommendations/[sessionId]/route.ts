import { NextResponse } from "next/server";
import { fetchFormattedPortfolio } from "@/features/recommendations/service";
import { requireAdultSession } from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const auth = await requireAdultSession();
    const { sessionId } = await context.params;
    const payload = await fetchFormattedPortfolio(auth.userId, sessionId);
    return NextResponse.json(payload);
  } catch (error) {
    return handleApiError(error);
  }
}
