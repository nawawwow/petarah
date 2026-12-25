import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  requireAdultSession,
  revokeCurrentSession,
} from "@/lib/auth/session";
import { handleApiError } from "@/lib/errors";

export async function POST() {
  try {
    await requireAdultSession();
    await revokeCurrentSession();
    const response = new NextResponse(null, { status: 204 });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
