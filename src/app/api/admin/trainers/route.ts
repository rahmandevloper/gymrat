import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { trainerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = trainerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid trainer data." },
      { status: 400 }
    );
  }

  const { data, error: dbErr } = await supabase
    .from("trainers")
    .insert({
      ...parsed.data,
      image_url: parsed.data.image_url || null,
    })
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ trainer: data }, { status: 201 });
}
