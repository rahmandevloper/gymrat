import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { enquirySchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please check your inputs." },
        { status: 400 }
      );
    }

    // Silent drop if honeypot bot field is filled
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ success: true });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database connection is not configured yet. Please add your Supabase credentials to .env.local to store enquiries.",
        },
        { status: 503 }
      );
    }

    const supabase = createClient();
    const { error } = await supabase.from("enquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      message: parsed.data.message,
      status: "new",
    });

    if (error) {
      console.error("Enquiry insert error:", error);
      return NextResponse.json(
        { error: "Unable to submit enquiry right now. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Enquiry received! Our team will reach out shortly.",
    });
  } catch (err) {
    console.error("Enquiry API error:", err);
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
