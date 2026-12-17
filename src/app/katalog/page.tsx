"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArtworkLightbox } from "@/components/ArtworkLightbox";
import { IconBookmark, IconDownload, IconSearch } from "@/components/Icons";
import { useMuseum } from "@/components/Providers";
import { StateNotice } from "@/components/SiteChrome";
import type { ArtworkOrientation } from "@/lib/types";
import { formatExifTokens, formatFileSize, getOrientation } from "@/lib/validation";

export default function CatalogPage() {
  const { status, errorMessage, wings, artworks, refresh, downloadArtwork } = useMuseum();
  const [query, setQuery] = useState("");
  const [wingFilter, setWingFilter] = useState("all");
  const [orientationFilter, setOrientationFilter] = useState<"all" | ArtworkOrientation>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [returnEl, setReturnEl] = useState<HTMLElement | null>(null);
  const [busyDownloadId, setBusyDownloadId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Katalog Arsip | PhotoCollect";
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return artworks.filter((art) => {
      if (wingFilter !== "all" && art.wingId !== wingFilter) return false;
      if (featuredOnly && !art.isFeatured) return false;
      if (orientationFilter !== "all" && getOrientation(art.width, art.height) !== orientationFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        art.title,
        art.caption,
        art.location,
        art.catalogCode,
        art.exif.camera ?? "",
        art.exif.lens ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [artworks, query, wingFilter, orientationFilter, featuredOnly]);

  const hasFilters =
    Boolean(query.trim()) ||
    wingFilter !== "all" ||
    orientationFilter !== "all" ||
    featuredOnly;

  const resetFilters = () => {
    setQuery("");
    setWingFilter("all");
    setOrientationFilter("all");
    setFeaturedOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="flex flex-col gap-3 border-b border-hairline pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-catalog text-xs text-ink-muted">INDEKS ARSIP</p>
          <h1
            className="mt-1.5 font-display font-medium text-ink"
            style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)" }}
          >
            Katalog Seluruh Karya
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-muted">
            Cari foto berdasarkan judul, lokasi, kode katalog, atau model kamera, lalu lihat penuh atau unduh berkas aslinya.
          </p>
        </div>
        <p className="font-mono-catalog text-xs text-ink-muted">
          Menampilkan {filtered.length} dari {artworks.length} karya
        </p>
      </header>

      {/* Panel Filter */}
      <section aria-label="Pencarian dan penyaringan katalog" className="mt-7 grid grid-cols-1 gap-4 rounded-[2px] border border-hairline bg-surface p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <label htmlFor="cari-katalog" className="block text-xs font-medium text-ink">
            Cari karya
          </label>
          <div className="relative mt-1.5">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="cari-katalog"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Judul, lokasi, kode PC-01, atau kamera..."
              className="min-h-[44px] w-full rounded-[4px] border border-edge bg-wall pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted"
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="filter-ruang" className="block text-xs font-medium text-ink">
            Ruang Pameran
          </label>
          <select
            id="filter-ruang"
            value={wingFilter}
            onChange={(e) => setWingFilter(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
          >
            <option value="all">Semua ruang</option>
            {wings.map((w) => (
              <option key={w.id} value={w.id}>
                {w.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-orientasi" className="block text-xs font-medium text-ink">
            Orientasi
          </label>
          <select
            id="filter-orientasi"
            value={orientationFilter}
            onChange={(e) =>
              setOrientationFilter(e.target.value as "all" | ArtworkOrientation)
            }
            className="mt-1.5 min-h-[44px] w-full rounded-[4px] border border-edge bg-wall px-3 text-sm text-ink"
          >
            <option value="all">Semua</option>
            <option value="landscape">Lanskap</option>
            <option value="portrait">Potret</option>
            <option value="square">Persegi</option>
          </select>
        </div>

        <div className="flex items-end lg:col-span-2">
          <label className="inline-flex min-h-[44px] w-full items-center gap-2 rounded-[4px] border border-hairline bg-wall px-3 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => setFeaturedOnly(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Karya Pilihan</span>
          </label>
        </div>
      </section>

      {/* Hasil Katalog */}
      <section aria-label="Daftar karya katalog" className="mt-8">
        {status === "loading" && (
          <StateNotice
            kind="loading"
            title="Memuat indeks katalog"
            description="Mengumpulkan daftar foto dari seluruh ruang pameran."
          />
        )}

        {status === "error" && (
          <StateNotice
            kind="error"
            title="Katalog gagal dimuat"
            description={errorMessage ?? "Terjadi kendala saat membaca data arsip."}
            action={
              <button
                type="button"
                onClick={() => void refresh()}
                className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
              >
                Muat Ulang
              </button>
            }
          />
        )}

        {status === "ready" && artworks.length === 0 && (
          <StateNotice
            kind="empty"
            title="Belum ada foto di arsip"
            description="Unggah foto pertamamu di Ruang Kurator agar tercatat di katalog ini."
            action={
              <Link
                href="/kurator"
                className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
              >
                Buka Ruang Kurator
              </Link>
            }
          />
        )}

        {status === "ready" && artworks.length > 0 && filtered.length === 0 && (
          <StateNotice
            kind="empty"
            title="Tidak ada karya yang cocok"
            description="Coba ubah kata kunci pencarian atau longgarkan filter ruang dan orientasi."
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
                >
                  Reset Filter
                </button>
              ) : undefined
            }
          />
        )}

        {status === "ready" && filtered.length > 0 && (
          <ul className="divide-y divide-hairline border-y border-hairline">
            {filtered.map((art, index) => {
              const wing = wings.find((w) => w.id === art.wingId);
              const exif = formatExifTokens(art.exif);
              const sizeLabel = formatFileSize(art.fileSizeBytes);

              return (
                <li
                  key={art.id}
                  className="grid grid-cols-1 gap-5 py-6 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-3 lg:col-span-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        setLightboxIndex(index);
                        setReturnEl(e.currentTarget);
                      }}
                      aria-label={`Lihat penuh ${art.title}`}
                      className="museum-mat block w-full p-2 text-left"
                    >
                      <div
                        className="overflow-hidden bg-muted"
                        style={{ aspectRatio: "4 / 3" }}
                      >
                        <img
                          src={art.imageUrl}
                          alt={art.title}
                          width={art.width}
                          height={art.height}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </button>
                  </div>

                  <div className="sm:col-span-6 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 font-mono-catalog text-xs text-ink-muted">
                      <span>{art.catalogCode}</span>
                      {wing && (
                        <>
                          <span>·</span>
                          <Link
                            href={`/ruang/${wing.slug}`}
                            className="text-accent hover:underline"
                          >
                            {wing.title}
                          </Link>
                        </>
                      )}
                      {art.isFeatured && (
                        <span className="inline-flex items-center gap-1 text-accent">
                          <IconBookmark filled className="h-3 w-3" />
                          Pilihan
                        </span>
                      )}
                      {art.isPlaceholder && (
                        <span className="border border-hairline bg-muted px-1.5 py-0.5 text-[11px]">
                          Contoh
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1 font-display text-2xl font-medium text-ink">
                      {art.title}
                    </h2>

                    {art.caption && (
                      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                        {art.caption}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono-catalog text-xs text-ink-muted">
                      <span>
                        {art.width} x {art.height} px
                      </span>
                      {sizeLabel && <span>· {sizeLabel}</span>}
                      {art.location && <span>· {art.location}</span>}
                      {art.exif.camera && <span>· {art.exif.camera}</span>}
                      {exif.length > 0 && <span>· {exif.join(" / ")}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:col-span-3 sm:justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        setLightboxIndex(index);
                        setReturnEl(e.currentTarget);
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-[4px] border border-edge bg-surface px-3.5 text-xs font-medium text-ink hover:bg-muted"
                    >
                      Lihat Penuh
                    </button>
                    <button
                      type="button"
                      disabled={busyDownloadId === art.id}
                      onClick={async () => {
                        setBusyDownloadId(art.id);
                        try {
                          await downloadArtwork(art);
                        } finally {
                          setBusyDownloadId(null);
                        }
                      }}
                      aria-label={`Unduh berkas asli ${art.title}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] bg-accent px-3.5 text-xs font-medium text-accent-ink hover:bg-[var(--accent-hover)] disabled:opacity-60"
                    >
                      <IconDownload className="h-3.5 w-3.5" />
                      <span>{busyDownloadId === art.id ? "Mengunduh..." : "Unduh"}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ArtworkLightbox
        artworks={filtered}
        activeIndex={lightboxIndex}
        wings={wings}
        returnFocusTo={returnEl}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
