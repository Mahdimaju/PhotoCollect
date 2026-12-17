import { NextResponse } from "next/server";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase-server";
import { mapArtworkRow, type ArtworkRow } from "@/lib/supabase-mappers";
import { validateUpdateArtwork } from "@/lib/validation";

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
  const parsed = validateUpdateArtwork(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.wingId !== undefined) updates.wing_id = parsed.data.wingId;
  if (parsed.data.caption !== undefined) updates.caption = parsed.data.caption;
  if (parsed.data.location !== undefined) updates.location = parsed.data.location;
  if (parsed.data.capturedAt !== undefined) updates.captured_at = parsed.data.capturedAt;
  if (parsed.data.isFeatured !== undefined) updates.is_featured = parsed.data.isFeatured;
  if (parsed.data.displayOrder !== undefined) updates.display_order = parsed.data.displayOrder;

  const { data, error } = await supabase
    .from("artworks")
    .update(updates)
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const row = data as ArtworkRow;
  const { data: signed } = await supabase.storage
    .from("museum-photos")
    .createSignedUrl(row.storage_path, 3600);

  return NextResponse.json({ artwork: mapArtworkRow(row, signed?.signedUrl) });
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

  const { data: row } = await supabase
    .from("artworks")
    .select("storage_path")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (row?.storage_path && !row.storage_path.startsWith("placeholder/")) {
    await supabase.storage.from("museum-photos").remove([row.storage_path]);
  }

  const { error } = await supabase
    .from("artworks")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
