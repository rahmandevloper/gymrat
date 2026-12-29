import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  let action = "revoke";
  try {
    const body = await request.json();
    if (body?.action === "expire") action = "expire";
  } catch {
    // default revoke
  }

  const nextStatus = action === "expire" ? "expired" : "cancelled";

  const { data, error: dbErr } = await supabase
    .from("memberships")
    .update({ status: nextStatus })
    .eq("id", params.id)
    .eq("is_trial", true)
    .select(
      "id, membership_code, user_id, plan_id, status, is_trial, starts_at, expires_at, created_at, updated_at"
    )
    .single();

  if (dbErr || !data) {
    return NextResponse.json(
      { error: dbErr?.message || "Free trial membership not found." },
      { status: 400 }
    );
  }

  return NextResponse.json({ trial: data });
}
