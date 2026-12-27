import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const admin = createAdminClient();

    if (event.event === "payment.captured") {
      const entity = event.payload?.payment?.entity;
      if (entity?.order_id && entity?.id) {
        await admin.rpc("confirm_razorpay_payment", {
          p_order_id: entity.order_id,
          p_payment_id: entity.id,
          p_signature: `webhook:${signature.slice(0, 32)}`,
          p_method: entity.method ?? null,
        });
      }
    } else if (event.event === "payment.failed") {
      const entity = event.payload?.payment?.entity;
      if (entity?.order_id) {
        await admin
          .from("payments")
          .update({
            status: "failed",
            razorpay_payment_id: entity.id ?? null,
            error_description: entity.error_description ?? "Payment failed",
          })
          .eq("razorpay_order_id", entity.order_id)
          .in("status", ["created", "pending"]);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
