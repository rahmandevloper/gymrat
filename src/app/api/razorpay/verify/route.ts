import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayClient, verifyRazorpaySignature } from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validators";
import { isRazorpayConfigured, isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured() || !isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Payment verification backend is not configured." },
        { status: 503 }
      );
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing or invalid payment verification fields." },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    // 1. Cryptographically verify Razorpay HMAC-SHA256 signature
    const isValidSignature = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // 2. Verify ownership & expected amount from database
    const admin = createAdminClient();
    const { data: orderRecord, error: orderErr } = await admin
      .from("payments")
      .select("id, user_id, amount_paise, currency, status")
      .eq("razorpay_order_id", razorpay_order_id)
      .single();

    if (orderErr || !orderRecord) {
      return NextResponse.json(
        { error: "Payment order record not found." },
        { status: 404 }
      );
    }

    if (orderRecord.user_id !== user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    // 3. Double-verify directly with Razorpay Payments API
    const razorpay = getRazorpayClient();
    const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);

    if (rzpPayment.order_id !== razorpay_order_id) {
      return NextResponse.json(
        { error: "Payment does not match the specified order." },
        { status: 400 }
      );
    }

    if (Number(rzpPayment.amount) !== orderRecord.amount_paise) {
      return NextResponse.json(
        { error: "Payment amount mismatch detected." },
        { status: 400 }
      );
    }

    if (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized") {
      await admin
        .from("payments")
        .update({
          status: "failed",
          razorpay_payment_id,
          error_description: `Gateway status: ${rzpPayment.status}`,
        })
        .eq("id", orderRecord.id);

      return NextResponse.json(
        { error: `Payment was not completed (status: ${rzpPayment.status}).` },
        { status: 400 }
      );
    }

    // 4. Atomically activate membership via idempotent SQL RPC
    const { data: confirmation, error: rpcError } = await admin.rpc(
      "confirm_razorpay_payment",
      {
        p_order_id: razorpay_order_id,
        p_payment_id: razorpay_payment_id,
        p_signature: razorpay_signature,
        p_method: rzpPayment.method ?? null,
      }
    );

    if (rpcError) {
      console.error("confirm_razorpay_payment RPC error:", rpcError);
      return NextResponse.json(
        { error: rpcError.message || "Failed to activate membership." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      confirmation,
      method: rzpPayment.method ?? null,
      razorpayPaymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json(
      { error: "Could not verify payment with Razorpay. Please contact support." },
      { status: 500 }
    );
  }
}
