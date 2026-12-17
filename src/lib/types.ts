export type WingLayoutStyle = "editorial" | "corridor" | "archival";
export type WingVisibility = "public" | "private";
export type DataMode = "supabase" | "local-preview";
export type ArtworkOrientation = "landscape" | "portrait" | "square";

export interface ExifMetadata {
  camera: string | null;
  lens: string | null;
  focalLength: string | null;
  aperture: string | null;
  shutter: string | null;
  iso: number | null;
}

export interface ExhibitionWing {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  curatorialNote: string;
  layoutStyle: WingLayoutStyle;
  visibility: WingVisibility;
  displayOrder: number;
  createdAt: string;
}

export interface Artwork {
  id: string;
  wingId: string;
  catalogCode: string;
  title: string;
  caption: string;
  location: string;
  capturedAt: string | null;
  storagePath: string;
  imageUrl: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  width: number;
  height: number;
  exif: ExifMetadata;
  isFeatured: boolean;
  isPlaceholder?: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface CreateWingInput {
  title: string;
  subtitle?: string;
  curatorialNote?: string;
  layoutStyle: WingLayoutStyle;
  visibility: WingVisibility;
}

export interface UpdateWingInput {
  title?: string;
  subtitle?: string;
  curatorialNote?: string;
  layoutStyle?: WingLayoutStyle;
  visibility?: WingVisibility;
  displayOrder?: number;
}

export interface CreateArtworkMeta {
  wingId: string;
  title: string;
  caption?: string;
  location?: string;
  capturedAt?: string | null;
  isFeatured?: boolean;
}

export interface UpdateArtworkInput {
  wingId?: string;
  title?: string;
  caption?: string;
  location?: string;
  capturedAt?: string | null;
  isFeatured?: boolean;
  displayOrder?: number;
}

export const LAYOUT_LABELS: Record<WingLayoutStyle, string> = {
  editorial: "Dinding Editorial",
  corridor: "Lorong Galeri",
  archival: "Lembar Arsip",
};

export const LAYOUT_DESCRIPTIONS: Record<WingLayoutStyle, string> = {
  editorial: "Komposisi asimetris lega dengan karya sorotan utama dan plakat cerita di samping.",
  corridor: "Susunan horizontal ala lorong museum di layar lebar, otomatis vertikal di ponsel.",
  archival: "Grid preservasi rasio aspek asli tanpa pemotongan paksa, dilengkapi nomor katalog.",
};

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;
