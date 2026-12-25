import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getDb,
  orders,
  recommendationItems,
  recommendationSets,
} from "@/db";
import {
  getPaymentAdapter,
  type PaymentProviderKey,
} from "@/lib/adapters/payment";
import { Errors, handleApiError } from "@/lib/errors";

const providerSchema = z.enum(["mock", "midtrans", "xendit"]);
const webhookPayloadSchema = z.object({
  provider_ref: z.string().min(1),
  status: z.enum(["PAID", "SETTLEMENT", "EXPIRED", "FAILED"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  try {
    const { provider: rawProvider } = await context.params;
    const provider = providerSchema.parse(rawProvider) as PaymentProviderKey;
    const rawBody = await request.text();

    const adapter = getPaymentAdapter(provider);
    if (!adapter.verifyWebhook(rawBody, request.headers)) {
      throw Errors.invalidWebhookSignature();
    }

    const payload = webhookPayloadSchema.parse(JSON.parse(rawBody));
    const db = getDb();

    const result = await db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.providerRef, payload.provider_ref));

      if (!order) {
        throw Errors.notFound("Referensi transaksi tidak ditemukan.");
      }

      // Idempotent replay: already PAID stays PAID with zero side effects.
      if (order.status === "PAID") {
        return { orderId: order.id, status: "PAID", idempotentReplay: true };
      }

      const nextStatus =
        payload.status === "PAID" || payload.status === "SETTLEMENT"
          ? "PAID"
          : payload.status;

      await tx
        .update(orders)
        .set({
          status: nextStatus,
          paidAt: nextStatus === "PAID" ? new Date() : null,
        })
        .where(eq(orders.id, order.id));

      if (nextStatus === "PAID" && order.sessionId) {
        const [recSet] = await tx
          .select({ id: recommendationSets.id })
          .from(recommendationSets)
          .where(eq(recommendationSets.sessionId, order.sessionId));

        if (recSet) {
          await tx
            .update(recommendationItems)
            .set({ isUnlocked: true })
            .where(eq(recommendationItems.setId, recSet.id));
        }
      }

      return { orderId: order.id, status: nextStatus, idempotentReplay: false };
    });

    return NextResponse.json({
      received: true,
      order_id: result.orderId,
      status: result.status,
      idempotent_replay: result.idempotentReplay,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
