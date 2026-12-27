import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const { error: dbErr } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", params.id);

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
