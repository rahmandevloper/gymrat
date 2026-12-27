import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";

const schema = z.object({
  key: z.enum(["hero", "about", "contact"]),
  value: z.record(z.unknown()),
});

export async function PATCH(request: Request) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  const { data, error: dbErr } = await supabase
    .from("site_settings")
    .upsert({ key: parsed.data.key, value: parsed.data.value })
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ setting: data });
}
