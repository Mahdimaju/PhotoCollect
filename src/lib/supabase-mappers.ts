import type { Artwork, ExhibitionWing, WingLayoutStyle, WingVisibility } from "./types";

export interface WingRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  curatorial_note: string | null;
  layout_style: string;
  visibility: string;
  display_order: number;
  created_at: string;
}

export interface ArtworkRow {
  id: string;
  wing_id: string;
  catalog_code: string;
  title: string;
  caption: string | null;
  location: string | null;
  captured_at: string | null;
  storage_path: string;
  image_url: string;
  original_filename: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  width: number;
  height: number;
  exif_camera: string | null;
  exif_lens: string | null;
  exif_focal_length: string | null;
  exif_aperture: string | null;
  exif_shutter: string | null;
  exif_iso: number | null;
  is_featured: boolean;
  display_order: number;
  created_at: string;
}

export function mapWingRow(row: WingRow): ExhibitionWing {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? "",
    curatorialNote: row.curatorial_note ?? "",
    layoutStyle: (row.layout_style as WingLayoutStyle) || "editorial",
    visibility: (row.visibility as WingVisibility) || "public",
    displayOrder: row.display_order ?? 0,
    createdAt: row.created_at,
  };
}

export function mapArtworkRow(row: ArtworkRow, signedUrl?: string): Artwork {
  return {
    id: row.id,
    wingId: row.wing_id,
    catalogCode: row.catalog_code,
    title: row.title,
    caption: row.caption ?? "",
    location: row.location ?? "",
    capturedAt: row.captured_at,
    storagePath: row.storage_path,
    imageUrl: signedUrl || row.image_url,
    originalFilename: row.original_filename ?? "",
    mimeType: row.mime_type ?? "image/jpeg",
    fileSizeBytes: Number(row.file_size_bytes ?? 0),
    width: row.width,
    height: row.height,
    exif: {
      camera: row.exif_camera,
      lens: row.exif_lens,
      focalLength: row.exif_focal_length,
      aperture: row.exif_aperture,
      shutter: row.exif_shutter,
      iso: row.exif_iso,
    },
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order ?? 0,
    createdAt: row.created_at,
  };
}
