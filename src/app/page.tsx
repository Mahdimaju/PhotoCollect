"use client";

import Link from "next/link";
import { useState } from "react";
import { ArtworkFrame } from "@/components/ArtworkFrame";
import { ArtworkLightbox } from "@/components/ArtworkLightbox";
import {
  IconLayoutArchival,
  IconLayoutCorridor,
  IconLayoutEditorial,
  IconLock,
} from "@/components/Icons";
import { useMuseum } from "@/components/Providers";
import { StateNotice } from "@/components/SiteChrome";
import { LAYOUT_LABELS, type Artwork, type WingLayoutStyle } from "@/lib/types";

function LayoutIcon({ style }: { style: WingLayoutStyle }) {
  if (style === "corridor") return <IconLayoutCorridor className="h-3.5 w-3.5" />;
  if (style === "archival") return <IconLayoutArchival className="h-3.5 w-3.5" />;
  return <IconLayoutEditorial className="h-3.5 w-3.5" />;
}

export default function LobbyPage() {
  const { mode, status, errorMessage, wings, artworks, refresh } = useMuseum();
  const [lightboxList, setLightboxList] = useState<Artwork[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [returnEl, setReturnEl] = useState<HTMLElement | null>(null);

  const featuredArtworks = artworks.filter((a) => a.isFeatured);
  const heroArtwork = featuredArtworks[0] ?? artworks[0] ?? null;
  const heroWing = heroArtwork ? wings.find((w) => w.id === heroArtwork.wingId) : undefined;
  const wallHighlights = featuredArtworks.filter((a) => a.id !== heroArtwork?.id);

  const openLightbox = (list: Artwork[], index: number, trigger: HTMLElement | null) => {
    setLightboxList(list);
    setLightboxIndex(index);
    setReturnEl(trigger);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {mode === "local-preview" && (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-hairline bg-surface px-4 py-3 text-xs text-ink-muted"
        >
          <p>
            <strong className="font-semibold text-ink">Mode Pratinjau Lokal aktif.</strong>{" "}
            Foto yang diunggah tersimpan di browser ini. Hubungkan proyek Supabase di{" "}
            <code className="font-mono-catalog text-ink">.env.local</code> untuk penyimpanan cloud permanen.
          </p>
          <Link
            href="/kurator"
            className="font-medium text-accent underline underline-offset-4 hover:text-[var(--accent-hover)]"
          >
            Buka Ruang Kurator
          </Link>
        </div>
      )}

      {/* Bagian 1: Pintu Masuk Pameran (Asimetris 7/5) */}
      <section className="grid grid-cols-1 gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20">
        <div className="lg:col-span-6">
          <h1
            className="font-display font-medium leading-[1.06] tracking-tight text-ink"
            style={{ fontSize: "clamp(2.5rem, 5.2vw, 4.4rem)" }}
          >
            Arsip foto pribadi, disusun layaknya ruang pameran.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted">
            Simpan jepretan dalam ruang bertema, lengkapi dengan cerita dan data kamera EXIF, lalu nikmati kembali setiap karya di dinding museum yang tenang.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#denah-ruang"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink transition-colors hover:bg-[var(--accent-hover)]"
            >
              Jelajahi Sayap Pameran
            </a>
            <Link
              href="/kurator"
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-edge bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-muted"
            >
              Kelola & Unggah Foto
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          {status === "loading" && (
            <div className="museum-mat p-5">
              <div className="aspect-[3/2] w-full animate-pulse bg-muted" />
              <p className="mt-3 font-mono-catalog text-xs text-ink-muted">
                Memuat karya sorotan utama...
              </p>
            </div>
          )}

          {status === "ready" && heroArtwork && (
            <ArtworkFrame
              artwork={heroArtwork}
              wingTitle={heroWing?.title}
              priority
              onInspect={(art, trigger) => {
                const list = featuredArtworks.length > 0 ? featuredArtworks : artworks;
                const idx = Math.max(0, list.findIndex((item) => item.id === art.id));
                openLightbox(list, idx, trigger);
              }}
            />
          )}

          {status === "ready" && !heroArtwork && (
            <StateNotice
              kind="empty"
              title="Dinding lobi masih menunggu karya pertamamu"
              description="Belum ada foto yang dipajang. Unggah foto pertama lewat Ruang Kurator agar tampil di sini."
              action={
                <Link
                  href="/kurator"
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)]"
                >
                  Unggah Foto Pertama
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Bagian 2: Denah Sayap Pameran (Indeks Katalog Horizontal Bernomor) */}
      <section id="denah-ruang" className="border-t border-hairline py-14 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-catalog text-xs text-ink-muted">DENAH MUSEUM</p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-ink sm:text-4xl">
              Sayap Ruang Pameran
            </h2>
          </div>
          <Link
            href="/katalog"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Buka Indeks Seluruh Katalog
          </Link>
        </div>

        <div className="mt-8">
          {status === "loading" && (
            <StateNotice
              kind="loading"
              title="Menyiapkan denah ruang pameran"
              description="Mengambil daftar ruang dan karya dari arsip."
            />
          )}

          {status === "error" && (
            <StateNotice
              kind="error"
              title="Denah pameran gagal dimuat"
              description={errorMessage ?? "Periksa koneksi atau konfigurasi penyimpanan."}
              action={
                <button
                  type="button"
                  onClick={() => void refresh()}
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
                >
                  Muat Ulang Arsip
                </button>
              }
            />
          )}

          {status === "ready" && wings.length === 0 && (
            <StateNotice
              kind="empty"
              title="Belum ada ruang pameran"
              description="Buat ruang pameran pertama (misalnya Street, Alam, atau Potret) untuk mulai mengelompokkan fotomu."
              action={
                <Link
                  href="/kurator"
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
                >
                  Buat Ruang Pertama
                </Link>
              }
            />
          )}

          {status === "ready" && wings.length > 0 && (
            <ol className="divide-y divide-hairline border-y border-hairline">
              {wings.map((wing, index) => {
                const wingArtworks = artworks.filter((a) => a.wingId === wing.id);
                const previews = wingArtworks.slice(0, 2);
                const num = String(index + 1).padStart(2, "0");

                return (
                  <li key={wing.id}>
                    <Link
                      href={`/ruang/${wing.slug}`}
                      className="group grid grid-cols-1 gap-6 py-8 transition-colors hover:bg-surface sm:px-4 md:grid-cols-12 md:items-center"
                    >
                      <div className="md:col-span-1">
                        <span className="font-mono-catalog text-sm text-accent">
                          {num}
                        </span>
                      </div>

                      <div className="md:col-span-6">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-2xl font-medium text-ink group-hover:text-accent sm:text-3xl">
                            {wing.title}
                          </h3>
                          {wing.visibility === "private" && (
                            <span className="inline-flex items-center gap-1 border border-edge px-2 py-0.5 font-mono-catalog text-[11px] text-ink-muted">
                              <IconLock className="h-3 w-3" />
                              Privat
                            </span>
                          )}
                        </div>

                        {wing.subtitle && (
                          <p className="mt-1.5 text-sm text-ink-muted">{wing.subtitle}</p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-catalog text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <LayoutIcon style={wing.layoutStyle} />
                            {LAYOUT_LABELS[wing.layoutStyle]}
                          </span>
                          <span>{wingArtworks.length} karya</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 md:col-span-5 md:justify-end">
                        {previews.length > 0 ? (
                          previews.map((art) => (
                            <div
                              key={art.id}
                              className="w-28 shrink-0 border border-hairline bg-surface p-1.5 sm:w-36"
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
                            </div>
                          ))
                        ) : (
                          <span className="font-mono-catalog text-xs text-ink-muted">
                            Ruang belum terisi karya
                          </span>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* Bagian 3: Dinding Karya Pilihan (hanya tampil jika ada karya pilihan selain hero) */}
      {status === "ready" && wallHighlights.length > 0 && (
        <section className="border-t border-hairline py-14 sm:py-20">
          <div className="max-w-xl">
            <p className="font-mono-catalog text-xs text-ink-muted">KURASI PILIHAN</p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-ink sm:text-4xl">
              Sorotan Lintas Ruang
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Jepretan yang ditandai sebagai karya unggulan dari berbagai sayap ruang pameran.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
            {wallHighlights.map((art) => {
              const wing = wings.find((w) => w.id === art.wingId);
              return (
                <ArtworkFrame
                  key={art.id}
                  artwork={art}
                  wingTitle={wing?.title}
                  matSize="compact"
                  onInspect={(clicked, trigger) => {
                    const idx = Math.max(
                      0,
                      featuredArtworks.findIndex((item) => item.id === clicked.id)
                    );
                    openLightbox(featuredArtworks, idx, trigger);
                  }}
                />
              );
            })}
          </div>
        </section>
      )}

      <ArtworkLightbox
        artworks={lightboxList}
        activeIndex={lightboxIndex}
        wings={wings}
        returnFocusTo={returnEl}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
