import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { classSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = classSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid class data." },
      { status: 400 }
    );
  }

  const { data, error: dbErr } = await supabase
    .from("classes")
    .insert({
      ...parsed.data,
      program_id: parsed.data.program_id || null,
      trainer_id: parsed.data.trainer_id || null,
      description: parsed.data.description || null,
    })
    .select(
      "*, trainer:trainers(id, name, specialization, image_url), program:programs(id, title, slug)"
    )
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ gymClass: data }, { status: 201 });
}
