import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";

const updateSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved"]).optional(),
  admin_notes: z.string().max(1000).optional().nullable(),
});

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry update." }, { status: 400 });
  }

  const { data, error: dbErr } = await supabase
    .from("enquiries")
    .update(parsed.data)
    .eq("id", params.id)
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ enquiry: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const { error: dbErr } = await supabase
    .from("enquiries")
    .delete()
    .eq("id", params.id);

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
