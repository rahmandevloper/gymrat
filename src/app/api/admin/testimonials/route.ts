import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { testimonialSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return error;

  const body = await request.json();
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid testimonial data." },
      { status: 400 }
    );
  }

  const { data, error: dbErr } = await supabase
    .from("testimonials")
    .insert({ ...parsed.data, avatar_url: parsed.data.avatar_url || null })
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ testimonial: data }, { status: 201 });
}
