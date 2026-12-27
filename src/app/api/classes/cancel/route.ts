import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

const schema = z.object({
  bookingId: z.string().uuid("Invalid booking ID."),
});

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase database is not configured yet." },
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
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("cancel_class_booking", {
      p_booking_id: parsed.data.bookingId,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Could not cancel booking." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, booking: data });
  } catch (err) {
    console.error("Cancel booking error:", err);
    return NextResponse.json(
      { error: "Failed to cancel class booking." },
      { status: 500 }
    );
  }
}
