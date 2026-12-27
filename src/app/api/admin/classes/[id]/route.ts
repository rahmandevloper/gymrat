import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { classSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = classSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid class update." },
      { status: 400 }
    );
  }

  const payload = {
    ...parsed.data,
    ...(parsed.data.program_id === "" ? { program_id: null } : {}),
    ...(parsed.data.trainer_id === "" ? { trainer_id: null } : {}),
  };

  const { data, error: dbErr } = await supabase
    .from("classes")
    .update(payload)
    .eq("id", params.id)
    .select(
      "*, trainer:trainers(id, name, specialization, image_url), program:programs(id, title, slug)"
    )
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ gymClass: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const { error: dbErr } = await supabase
    .from("classes")
    .delete()
    .eq("id", params.id);

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
