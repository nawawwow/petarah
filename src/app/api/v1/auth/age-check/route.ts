import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdult18Plus, parseIsoDate } from "@/lib/age-gate";
import { Errors, handleApiError } from "@/lib/errors";

const ageCheckSchema = z.object({
  date_of_birth: z.string().min(10).max(10),
});

export async function POST(request: Request) {
  try {
    const body = ageCheckSchema.parse(await request.json());
    if (!parseIsoDate(body.date_of_birth)) {
      throw Errors.badRequest("Format tanggal lahir harus YYYY-MM-DD yang valid.");
    }

    const eligible = isAdult18Plus(body.date_of_birth);
    return NextResponse.json({
      eligible,
      waitlist_offered: !eligible,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
