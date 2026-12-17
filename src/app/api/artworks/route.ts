import { NextResponse } from "next/server";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase-server";
import { mapArtworkRow, type ArtworkRow } from "@/lib/supabase-mappers";
import { formatCatalogCode } from "@/lib/validation";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "local-preview", artworks: [] });
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("artworks")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []) as ArtworkRow[];
  const storagePaths = rows
    .map((r) => r.storage_path)
    .filter((p) => Boolean(p) && !p.startsWith("placeholder/"));

  const signedMap = new Map<string, string>();
  if (storagePaths.length > 0) {
    // shortcut: signed URL berdurasi 1 jam per permintaan; tambahkan cache CDN jika trafik publik tinggi.
    const { data: signed } = await supabase.storage
      .from("museum-photos")
      .createSignedUrls(storagePaths, 3600);
    signed?.forEach((item) => {
      if (item.path && item.signedUrl) {
        signedMap.set(item.path, item.signedUrl);
      }
    });
  }

  return NextResponse.json({
    mode: "supabase",
    artworks: rows.map((row) => mapArtworkRow(row, signedMap.get(row.storage_path))),
  });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 });
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Silakan masuk sebagai kurator terlebih dahulu." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Payload karya tidak valid." }, { status: 400 });
  }

  const wingId = typeof body.wingId === "string" ? body.wingId.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const storagePath = typeof body.storagePath === "string" ? body.storagePath.trim() : "";
  const width = Number(body.width);
  const height = Number(body.height);

  if (!wingId || !title || title.length > 120 || !storagePath || !Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    return NextResponse.json(
      { error: "Data karya (ruang, judul, berkas, dan dimensi) harus lengkap dan valid." },
      { status: 400 }
    );
  }

  if (!storagePath.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: "Jalur penyimpanan tidak sesuai pemilik sesi." }, { status: 403 });
  }

  const { data: wings } = await supabase
    .from("exhibition_wings")
    .select("id")
    .order("display_order", { ascending: true });
  const wingIndex = Math.max(1, (wings ?? []).findIndex((w) => w.id === wingId) + 1);

  const { count } = await supabase
    .from("artworks")
    .select("id", { count: "exact", head: true })
    .eq("wing_id", wingId);

  const itemNumber = (count ?? 0) + 1;
  const exif = (body.exif ?? {}) as Record<string, unknown>;

  const { data, error } = await supabase
    .from("artworks")
    .insert({
      owner_id: user.id,
      wing_id: wingId,
      catalog_code: formatCatalogCode(wingIndex, itemNumber),
      title,
      caption: typeof body.caption === "string" ? body.caption.trim().slice(0, 600) : "",
      location: typeof body.location === "string" ? body.location.trim().slice(0, 120) : "",
      captured_at:
        typeof body.capturedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.capturedAt)
          ? body.capturedAt
          : null,
      storage_path: storagePath,
      image_url: storagePath,
      original_filename:
        typeof body.originalFilename === "string" ? body.originalFilename.slice(0, 180) : "",
      mime_type: typeof body.mimeType === "string" ? body.mimeType : "image/jpeg",
      file_size_bytes: Math.max(0, Math.round(Number(body.fileSizeBytes) || 0)),
      width: Math.round(width),
      height: Math.round(height),
      exif_camera: typeof exif.camera === "string" ? exif.camera.slice(0, 120) : null,
      exif_lens: typeof exif.lens === "string" ? exif.lens.slice(0, 120) : null,
      exif_focal_length: typeof exif.focalLength === "string" ? exif.focalLength.slice(0, 32) : null,
      exif_aperture: typeof exif.aperture === "string" ? exif.aperture.slice(0, 32) : null,
      exif_shutter: typeof exif.shutter === "string" ? exif.shutter.slice(0, 32) : null,
      exif_iso: typeof exif.iso === "number" && exif.iso > 0 ? Math.round(exif.iso) : null,
      is_featured: Boolean(body.isFeatured),
      display_order: count ?? 0,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: signed } = await supabase.storage
    .from("museum-photos")
    .createSignedUrl(storagePath, 3600);

  return NextResponse.json(
    { artwork: mapArtworkRow(data as ArtworkRow, signed?.signedUrl) },
    { status: 201 }
  );
}
