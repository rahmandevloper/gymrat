import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { failPaymentSchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = failPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const admin = createAdminClient();
    await admin
      .from("payments")
      .update({
        status: "failed",
        error_description:
          parsed.data.error_description ?? "Payment cancelled or failed.",
      })
      .eq("razorpay_order_id", parsed.data.razorpay_order_id)
      .eq("user_id", user.id)
      .in("status", ["created", "pending"]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Fail payment logging error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
