import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { planSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = planSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid plan update." },
      { status: 400 }
    );
  }

  const { data, error: dbErr } = await supabase
    .from("membership_plans")
    .update(parsed.data)
    .eq("id", params.id)
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ plan: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const { error: dbErr } = await supabase
    .from("membership_plans")
    .delete()
    .eq("id", params.id);

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
