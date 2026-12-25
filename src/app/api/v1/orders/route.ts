import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assessmentSessions, getDb, orders } from "@/db";
import { getPaymentAdapter } from "@/lib/adapters/payment";
import { requireAdultSession } from "@/lib/auth/session";
import { getUnlockPriceIdr } from "@/lib/config";
import { Errors, handleApiError } from "@/lib/errors";

const createOrderSchema = z.object({
  session_id: z.string().uuid(),
  payment_method: z.enum(["QRIS", "VA"]),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAdultSession();
    const body = createOrderSchema.parse(await request.json());
    const db = getDb();

    const [session] = await db
      .select({ id: assessmentSessions.id })
      .from(assessmentSessions)
      .where(
        and(
          eq(assessmentSessions.id, body.session_id),
          eq(assessmentSessions.userId, auth.userId),
        ),
      );

    if (!session) {
      throw Errors.notFound("Sesi asesmen tidak ditemukan.");
    }

    const [alreadyPaid] = await db
      .select({ id: orders.id, providerRef: orders.providerRef })
      .from(orders)
      .where(
        and(
          eq(orders.userId, auth.userId),
          eq(orders.sessionId, body.session_id),
          eq(orders.status, "PAID"),
        ),
      )
      .limit(1);

    if (alreadyPaid) {
      return NextResponse.json({
        order_id: alreadyPaid.id,
        provider_ref: alreadyPaid.providerRef,
        status: "PAID",
        already_unlocked: true,
      });
    }

    const amountIdr = getUnlockPriceIdr();
    const orderId = randomUUID();
    const checkout = await getPaymentAdapter().createCheckout({
      orderId,
      amountIdr,
      method: body.payment_method,
      description: "Petarah — Buka Portofolio 5 Jalur (Sekali Bayar)",
    });

    await db.insert(orders).values({
      id: orderId,
      userId: auth.userId,
      sessionId: body.session_id,
      provider: checkout.provider,
      providerRef: checkout.providerRef,
      amountIdr,
      status: "PENDING",
    });

    return NextResponse.json(
      {
        order_id: orderId,
        provider: checkout.provider,
        provider_ref: checkout.providerRef,
        amount_idr: amountIdr,
        payment_method: body.payment_method,
        status: "PENDING",
        checkout_url: checkout.checkoutUrl,
        instructions: checkout.instructions,
        expires_at: checkout.expiresAt,
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
