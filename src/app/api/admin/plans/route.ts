import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { planSchema } from "@/lib/validators";

export async function GET() {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const { data, error: dbErr } = await supabase
    .from("membership_plans")
    .select("*")
    .order("sort_order", { ascending: true });

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ plans: data });
}

export async function POST(request: Request) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid plan data." },
      { status: 400 }
    );
  }

  const { data, error: dbErr } = await supabase
    .from("membership_plans")
    .insert(parsed.data)
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ plan: data }, { status: 201 });
}
