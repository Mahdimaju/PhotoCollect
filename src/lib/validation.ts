import type {
  ArtworkOrientation,
  CreateWingInput,
  ExifMetadata,
  UpdateArtworkInput,
  UpdateWingInput,
  WingLayoutStyle,
  WingVisibility,
} from "./types";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

const VALID_LAYOUTS = new Set<WingLayoutStyle>(["editorial", "corridor", "archival"]);
const VALID_VISIBILITIES = new Set<WingVisibility>(["public", "private"]);

export function slugifyTitle(input: string): string {
  const base = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "ruang-pameran";
}

export function formatCatalogCode(wingNumber: number, itemNumber: number): string {
  const w = String(Math.max(1, wingNumber)).padStart(2, "0");
  const i = String(Math.max(1, itemNumber)).padStart(2, "0");
  return `PC-${w}-${i}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getOrientation(width: number, height: number): ArtworkOrientation {
  if (width <= 0 || height <= 0) return "landscape";
  const ratio = width / height;
  if (ratio > 1.08) return "landscape";
  if (ratio < 0.92) return "portrait";
  return "square";
}

export function formatExifTokens(exif: ExifMetadata): string[] {
  const tokens: string[] = [];
  if (exif.focalLength) tokens.push(exif.focalLength);
  if (exif.aperture) tokens.push(exif.aperture);
  if (exif.shutter) tokens.push(exif.shutter);
  if (typeof exif.iso === "number" && exif.iso > 0) tokens.push(`ISO ${exif.iso}`);
  return tokens;
}

export function validateImageFile(file: {
  type: string;
  size: number;
  name: string;
}): string | null {
  const allowed = ALLOWED_IMAGE_TYPES as readonly string[];
  if (!allowed.includes(file.type)) {
    return `Format "${file.name}" tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.`;
  }
  if (file.size <= 0) {
    return `Berkas "${file.name}" kosong dan tidak dapat diunggah.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Ukuran "${file.name}" melebihi batas 15 MB.`;
  }
  return null;
}

export function validateCreateWing(
  raw: unknown
): { ok: true; data: CreateWingInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data ruang pameran tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  if (title.length < 2 || title.length > 80) {
    return { ok: false, error: "Nama ruang harus berisi 2 sampai 80 karakter." };
  }
  const subtitle = typeof obj.subtitle === "string" ? obj.subtitle.trim().slice(0, 140) : "";
  const curatorialNote =
    typeof obj.curatorialNote === "string" ? obj.curatorialNote.trim().slice(0, 600) : "";
  const layoutStyle = obj.layoutStyle as WingLayoutStyle;
  if (!VALID_LAYOUTS.has(layoutStyle)) {
    return { ok: false, error: "Pilihan tata letak dinding tidak dikenali." };
  }
  const visibility = (obj.visibility ?? "public") as WingVisibility;
  if (!VALID_VISIBILITIES.has(visibility)) {
    return { ok: false, error: "Pilihan visibilitas ruang tidak valid." };
  }

  return {
    ok: true,
    data: { title, subtitle, curatorialNote, layoutStyle, visibility },
  };
}

export function validateUpdateWing(
  raw: unknown
): { ok: true; data: UpdateWingInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data pembaruan ruang tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const data: UpdateWingInput = {};

  if (obj.title !== undefined) {
    const title = typeof obj.title === "string" ? obj.title.trim() : "";
    if (title.length < 2 || title.length > 80) {
      return { ok: false, error: "Nama ruang harus berisi 2 sampai 80 karakter." };
    }
    data.title = title;
  }
  if (obj.subtitle !== undefined) {
    data.subtitle = typeof obj.subtitle === "string" ? obj.subtitle.trim().slice(0, 140) : "";
  }
  if (obj.curatorialNote !== undefined) {
    data.curatorialNote =
      typeof obj.curatorialNote === "string" ? obj.curatorialNote.trim().slice(0, 600) : "";
  }
  if (obj.layoutStyle !== undefined) {
    if (!VALID_LAYOUTS.has(obj.layoutStyle as WingLayoutStyle)) {
      return { ok: false, error: "Pilihan tata letak dinding tidak dikenali." };
    }
    data.layoutStyle = obj.layoutStyle as WingLayoutStyle;
  }
  if (obj.visibility !== undefined) {
    if (!VALID_VISIBILITIES.has(obj.visibility as WingVisibility)) {
      return { ok: false, error: "Pilihan visibilitas ruang tidak valid." };
    }
    data.visibility = obj.visibility as WingVisibility;
  }
  if (obj.displayOrder !== undefined) {
    if (typeof obj.displayOrder !== "number" || !Number.isInteger(obj.displayOrder)) {
      return { ok: false, error: "Urutan ruang harus berupa bilangan bulat." };
    }
    data.displayOrder = obj.displayOrder;
  }

  return { ok: true, data };
}

export function validateUpdateArtwork(
  raw: unknown
): { ok: true; data: UpdateArtworkInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data pembaruan karya tidak valid." };
  }
  const obj = raw as Record<string, unknown>;
  const data: UpdateArtworkInput = {};

  if (obj.title !== undefined) {
    const title = typeof obj.title === "string" ? obj.title.trim() : "";
    if (title.length < 1 || title.length > 120) {
      return { ok: false, error: "Judul karya harus berisi 1 sampai 120 karakter." };
    }
    data.title = title;
  }
  if (obj.wingId !== undefined) {
    if (typeof obj.wingId !== "string" || !obj.wingId.trim()) {
      return { ok: false, error: "Ruang tujuan tidak valid." };
    }
    data.wingId = obj.wingId.trim();
  }
  if (obj.caption !== undefined) {
    data.caption = typeof obj.caption === "string" ? obj.caption.trim().slice(0, 600) : "";
  }
  if (obj.location !== undefined) {
    data.location = typeof obj.location === "string" ? obj.location.trim().slice(0, 120) : "";
  }
  if (obj.capturedAt !== undefined) {
    if (obj.capturedAt === null || obj.capturedAt === "") {
      data.capturedAt = null;
    } else if (typeof obj.capturedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(obj.capturedAt)) {
      data.capturedAt = obj.capturedAt;
    } else {
      return { ok: false, error: "Format tanggal harus YYYY-MM-DD." };
    }
  }
  if (obj.isFeatured !== undefined) {
    data.isFeatured = Boolean(obj.isFeatured);
  }
  if (obj.displayOrder !== undefined) {
    if (typeof obj.displayOrder !== "number" || !Number.isInteger(obj.displayOrder)) {
      return { ok: false, error: "Urutan karya harus berupa bilangan bulat." };
    }
    data.displayOrder = obj.displayOrder;
  }

  return { ok: true, data };
}
