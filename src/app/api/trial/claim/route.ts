import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimTrialSchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/utils";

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

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in or create an account to start your free trial." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = claimTrialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please check your details." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("claim_free_trial", {
      p_full_name: parsed.data.fullName,
      p_phone: parsed.data.phone,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Could not activate your 7-day free trial." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      trial: data,
    });
  } catch (err) {
    console.error("Claim free trial error:", err);
    return NextResponse.json(
      { error: "Unable to activate your free trial right now. Please try again." },
      { status: 500 }
    );
  }
}
