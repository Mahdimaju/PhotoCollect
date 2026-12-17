import { NextResponse } from "next/server";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase-server";
import { mapWingRow, type WingRow } from "@/lib/supabase-mappers";
import { validateUpdateWing } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Akses ditolak. Masuk sebagai kurator." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = validateUpdateWing(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.subtitle !== undefined) updates.subtitle = parsed.data.subtitle;
  if (parsed.data.curatorialNote !== undefined) updates.curatorial_note = parsed.data.curatorialNote;
  if (parsed.data.layoutStyle !== undefined) updates.layout_style = parsed.data.layoutStyle;
  if (parsed.data.visibility !== undefined) updates.visibility = parsed.data.visibility;
  if (parsed.data.displayOrder !== undefined) updates.display_order = parsed.data.displayOrder;

  const { data, error } = await supabase
    .from("exhibition_wings")
    .update(updates)
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ wing: mapWingRow(data as WingRow) });
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Akses ditolak. Masuk sebagai kurator." }, { status: 401 });
  }

  // Hapus berkas foto di Storage terlebih dahulu sebelum baris database terhapus cascade.
  const { data: artworks } = await supabase
    .from("artworks")
    .select("storage_path")
    .eq("wing_id", id)
    .eq("owner_id", user.id);

  const paths = (artworks ?? [])
    .map((a) => a.storage_path)
    .filter((p): p is string => Boolean(p) && !p.startsWith("placeholder/"));

  if (paths.length > 0) {
    await supabase.storage.from("museum-photos").remove(paths);
  }

  const { error } = await supabase
    .from("exhibition_wings")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
