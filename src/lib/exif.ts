import exifr from "exifr";
import type { ExifMetadata } from "./types";

export interface ExtractedPhotoInfo {
  width: number;
  height: number;
  capturedAt: string | null;
  exif: ExifMetadata;
}

function formatShutter(seconds: unknown): string | null {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) return null;
  if (seconds >= 1) return `${Number(seconds.toFixed(1))}s`;
  const denom = Math.round(1 / seconds);
  return denom > 0 ? `1/${denom}s` : null;
}

function formatDate(raw: unknown): string | null {
  if (!(raw instanceof Date) || Number.isNaN(raw.getTime())) return null;
  const year = raw.getFullYear();
  const month = String(raw.getMonth() + 1).padStart(2, "0");
  const day = String(raw.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const result = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      if (result.width > 0 && result.height > 0) return result;
    } catch {
      // Jatuh ke Image element untuk format yang tidak didukung createImageBitmap.
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth || 1200, height: img.naturalHeight || 900 });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Gagal membaca dimensi berkas "${file.name}".`));
    };
    img.src = url;
  });
}

export async function extractPhotoInfo(file: File): Promise<ExtractedPhotoInfo> {
  const [{ width, height }, parsed] = await Promise.all([
    readImageDimensions(file),
    exifr
      .parse(file, {
        pick: [
          "Make",
          "Model",
          "LensModel",
          "FocalLength",
          "FNumber",
          "ExposureTime",
          "ISO",
          "DateTimeOriginal",
        ],
      })
      .catch(() => null),
  ]);

  const make = typeof parsed?.Make === "string" ? parsed.Make.trim() : "";
  const model = typeof parsed?.Model === "string" ? parsed.Model.trim() : "";
  const camera =
    model && make && !model.toLowerCase().startsWith(make.toLowerCase())
      ? `${make} ${model}`
      : model || make || null;

  const lens = typeof parsed?.LensModel === "string" ? parsed.LensModel.trim() || null : null;
  const focalLength =
    typeof parsed?.FocalLength === "number" && parsed.FocalLength > 0
      ? `${Math.round(parsed.FocalLength)}mm`
      : null;
  const aperture =
    typeof parsed?.FNumber === "number" && parsed.FNumber > 0
      ? `f/${Number(parsed.FNumber.toFixed(1))}`
      : null;
  const shutter = formatShutter(parsed?.ExposureTime);
  const iso =
    typeof parsed?.ISO === "number" && Number.isFinite(parsed.ISO) && parsed.ISO > 0
      ? Math.round(parsed.ISO)
      : null;

  return {
    width,
    height,
    capturedAt: formatDate(parsed?.DateTimeOriginal),
    exif: { camera, lens, focalLength, aperture, shutter, iso },
  };
}
