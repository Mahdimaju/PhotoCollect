"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Artwork, ExhibitionWing } from "@/lib/types";
import { formatExifTokens, formatFileSize } from "@/lib/validation";
import { IconArrowLeft, IconArrowRight, IconClose, IconDownload } from "./Icons";
import { useMuseum } from "./Providers";

interface ArtworkLightboxProps {
  artworks: Artwork[];
  activeIndex: number | null;
  wings: ExhibitionWing[];
  returnFocusTo: HTMLElement | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function ArtworkLightbox({
  artworks,
  activeIndex,
  wings,
  returnFocusTo,
  onClose,
  onNavigate,
}: ArtworkLightboxProps) {
  const { downloadArtwork } = useMuseum();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadErr, setDownloadErr] = useState<{ id: string; text: string } | null>(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < artworks.length;
  const artwork = isOpen ? artworks[activeIndex] : null;
  const wing = artwork ? wings.find((w) => w.id === artwork.wingId) : undefined;
  const downloadError = artwork && downloadErr?.id === artwork.id ? downloadErr.text : null;

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowRight" && artworks.length > 1) {
        e.preventDefault();
        onNavigate((activeIndex! + 1) % artworks.length);
        return;
      }
      if (e.key === "ArrowLeft" && artworks.length > 1) {
        e.preventDefault();
        onNavigate((activeIndex! - 1 + artworks.length) % artworks.length);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      returnFocusTo?.focus();
    };
  }, [isOpen, activeIndex, artworks.length, onClose, onNavigate, returnFocusTo]);

  if (!isOpen || !artwork) return null;

  const exifTokens = formatExifTokens(artwork.exif);
  const hasExif = Boolean(artwork.exif.camera || artwork.exif.lens || exifTokens.length > 0);
  const sizeLabel = formatFileSize(artwork.fileSizeBytes);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadErr(null);
    try {
      await downloadArtwork(artwork);
    } catch (err) {
      setDownloadErr({
        id: artwork.id,
        text: err instanceof Error ? err.message : "Gagal mengunduh berkas asli.",
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: "var(--scrim)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-artwork-title"
        className="museum-reveal flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[2px] border border-hairline bg-wall lg:grid lg:grid-cols-12"
        style={{ boxShadow: "var(--shadow-modal)" }}
      >
        <div className="relative flex flex-1 items-center justify-center bg-muted p-4 sm:p-8 lg:col-span-8 lg:min-h-[540px]">
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            width={artwork.width}
            height={artwork.height}
            className="max-h-[54dvh] w-auto max-w-full rounded-[2px] border border-hairline bg-surface object-contain p-2 sm:p-3 lg:max-h-[82dvh]"
          />

          {artworks.length > 1 && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between sm:inset-x-5">
              <button
                type="button"
                onClick={() =>
                  onNavigate((activeIndex! - 1 + artworks.length) % artworks.length)
                }
                aria-label="Karya sebelumnya"
                className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted"
              >
                <IconArrowLeft className="h-4 w-4" />
              </button>
              <span className="pointer-events-auto rounded-[4px] border border-hairline bg-wall px-3 py-1.5 font-mono-catalog text-xs text-ink">
                {activeIndex! + 1} / {artworks.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigate((activeIndex! + 1) % artworks.length)}
                aria-label="Karya berikutnya"
                className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted"
              >
                <IconArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <aside className="flex flex-col overflow-y-auto border-t border-hairline bg-surface p-5 sm:p-7 lg:col-span-4 lg:border-l lg:border-t-0">
          <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
            <div>
              <p className="font-mono-catalog text-xs text-ink-muted">
                {artwork.catalogCode}
                {artwork.isPlaceholder ? " · CONTOH PAJANGAN" : ""}
              </p>
              {wing && (
                <Link
                  href={`/ruang/${wing.slug}`}
                  onClick={onClose}
                  className="mt-1 inline-block text-xs font-medium text-accent underline-offset-4 hover:underline"
                >
                  Ruang: {wing.title}
                </Link>
              )}
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Tutup tampilan penuh"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[4px] border border-edge bg-wall text-ink hover:bg-muted"
            >
              <IconClose className="h-4 w-4" />
            </button>
          </div>

          <h2
            id="lightbox-artwork-title"
            className="mt-5 font-display text-2xl font-medium leading-tight text-ink sm:text-3xl"
          >
            {artwork.title}
          </h2>

          {artwork.caption && (
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {artwork.caption}
            </p>
          )}

          <dl className="mt-6 space-y-2.5 border-t border-hairline pt-4 text-sm">
            {artwork.location && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Lokasi</dt>
                <dd className="text-right font-medium text-ink">{artwork.location}</dd>
              </div>
            )}
            {artwork.capturedAt && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Tanggal</dt>
                <dd className="font-mono-catalog text-right text-ink">{artwork.capturedAt}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Dimensi</dt>
              <dd className="font-mono-catalog text-right text-ink">
                {artwork.width} x {artwork.height} px
              </dd>
            </div>
            {sizeLabel && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Ukuran Berkas</dt>
                <dd className="font-mono-catalog text-right text-ink">{sizeLabel}</dd>
              </div>
            )}
          </dl>

          {hasExif && (
            <div className="mt-5 border-t border-hairline pt-4">
              <p className="font-mono-catalog text-xs text-ink-muted">DATA KAMERA (EXIF)</p>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                {artwork.exif.camera && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Kamera</dt>
                    <dd className="font-mono-catalog text-right text-ink">{artwork.exif.camera}</dd>
                  </div>
                )}
                {artwork.exif.lens && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Lensa</dt>
                    <dd className="font-mono-catalog text-right text-ink">{artwork.exif.lens}</dd>
                  </div>
                )}
                {exifTokens.length > 0 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Eksposur</dt>
                    <dd className="font-mono-catalog text-right text-ink">
                      {exifTokens.join(" · ")}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          <div className="mt-auto pt-6">
            {downloadError && (
              <p role="alert" className="mb-3 text-xs text-danger">
                {downloadError}
              </p>
            )}
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-medium text-accent-ink transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              <IconDownload className="h-4 w-4" />
              <span>{downloading ? "Menyiapkan berkas..." : "Unduh Berkas Asli"}</span>
            </button>
            <p className="mt-2.5 text-center font-mono-catalog text-[11px] text-ink-muted">
              Papan ketik: panah kiri/kanan pindah karya, Esc tutup
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
