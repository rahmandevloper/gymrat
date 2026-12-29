import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayClient } from "@/lib/razorpay";
import { createOrderSchema } from "@/lib/validators";
import { isRazorpayConfigured, isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Please add your Supabase credentials to .env.local.",
        },
        { status: 503 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay gateway keys are not configured yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to accept real payments.",
        },
        { status: 503 }
      );
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in to purchase a membership." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }

    // Fetch authoritative plan pricing directly from Supabase (never trust client price)
    const { data: plan, error: planError } = await supabase
      .from("membership_plans")
      .select("id, slug, name, price_inr, duration_days, is_active, is_trial")
      .eq("id", parsed.data.planId)
      .eq("is_active", true)
      .single();

    if (planError || !plan) {
      return NextResponse.json(
        { error: "Selected membership plan is not available." },
        { status: 404 }
      );
    }

    if (plan.is_trial || plan.price_inr <= 0) {
      return NextResponse.json(
        {
          error:
            "The 7-Day Free Trial does not require payment. Activate it directly from /free-trial.",
        },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email, phone")
      .eq("id", user.id)
      .single();

    const amountPaise = plan.price_inr * 100;
    const receiptNumber = `IRF-RCP-${Date.now()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: receiptNumber,
      notes: {
        user_id: user.id,
        plan_id: plan.id,
        plan_slug: plan.slug,
      },
    });

    // Record order row using server-only service role client
    const admin = createAdminClient();
    const { error: insertError } = await admin.from("payments").insert({
      user_id: user.id,
      plan_id: plan.id,
      razorpay_order_id: order.id,
      amount_paise: amountPaise,
      currency: "INR",
      status: "created",
      receipt_number: receiptNumber,
    });

    if (insertError) {
      console.error("Failed to record payment order:", insertError);
      return NextResponse.json(
        { error: "Could not initialize payment order. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      orderId: order.id,
      amount: amountPaise,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      receiptNumber,
      plan: {
        id: plan.id,
        name: plan.name,
        price_inr: plan.price_inr,
        duration_days: plan.duration_days,
      },
      prefill: {
        name: profile?.full_name || user.user_metadata?.full_name || "",
        email: profile?.email || user.email || "",
        contact: profile?.phone || "",
      },
    });
  } catch (err) {
    console.error("Create Razorpay order error:", err);
    return NextResponse.json(
      { error: "Payment gateway error. Please try again shortly." },
      { status: 500 }
    );
  }
}
