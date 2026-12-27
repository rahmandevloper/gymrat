import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

const schema = z.object({
  classId: z.string().uuid("Invalid class ID."),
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
      return NextResponse.json(
        { error: "Please log in to book a class." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid class ID." }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("book_class", {
      p_class_id: parsed.data.classId,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Could not book class." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, booking: data });
  } catch (err) {
    console.error("Book class error:", err);
    return NextResponse.json(
      { error: "Failed to process class booking." },
      { status: 500 }
    );
  }
}
