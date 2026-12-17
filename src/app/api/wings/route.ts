import { NextResponse } from "next/server";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase-server";
import { mapWingRow, type WingRow } from "@/lib/supabase-mappers";
import { slugifyTitle, validateCreateWing } from "@/lib/validation";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "local-preview", wings: [] });
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("exhibition_wings")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: "supabase",
    wings: (data as WingRow[]).map(mapWingRow),
  });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi di .env.local." },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Silakan masuk sebagai kurator terlebih dahulu." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = validateCreateWing(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { count } = await supabase
    .from("exhibition_wings")
    .select("id", { count: "exact", head: true });

  const baseSlug = slugifyTitle(parsed.data.title);
  const { data: existing } = await supabase
    .from("exhibition_wings")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();

  const slug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

  const { data, error } = await supabase
    .from("exhibition_wings")
    .insert({
      owner_id: user.id,
      slug,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle ?? "",
      curatorial_note: parsed.data.curatorialNote ?? "",
      layout_style: parsed.data.layoutStyle,
      visibility: parsed.data.visibility,
      display_order: count ?? 0,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ wing: mapWingRow(data as WingRow) }, { status: 201 });
}
