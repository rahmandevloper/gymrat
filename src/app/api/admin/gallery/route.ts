import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { galleryItemSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = galleryItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid gallery item." },
      { status: 400 }
    );
  }

  const { data, error: dbErr } = await supabase
    .from("gallery_items")
    .insert(parsed.data)
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ item: data }, { status: 201 });
}
