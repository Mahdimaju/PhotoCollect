"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArtworkLightbox } from "@/components/ArtworkLightbox";
import {
  IconArrowLeft,
  IconLayoutArchival,
  IconLayoutCorridor,
  IconLayoutEditorial,
  IconLock,
} from "@/components/Icons";
import { useMuseum } from "@/components/Providers";
import { StateNotice } from "@/components/SiteChrome";
import { WingExhibition } from "@/components/WingExhibition";
import { LAYOUT_LABELS, type WingLayoutStyle } from "@/lib/types";

const LAYOUT_OPTIONS: Array<{ value: WingLayoutStyle; label: string }> = [
  { value: "editorial", label: LAYOUT_LABELS.editorial },
  { value: "corridor", label: LAYOUT_LABELS.corridor },
  { value: "archival", label: LAYOUT_LABELS.archival },
];

function WingPageContent() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug ?? "";
  const { status, errorMessage, wings, artworks, refresh } = useMuseum();

  const wingIndex = wings.findIndex((w) => w.slug === slug);
  const wing = wingIndex >= 0 ? wings[wingIndex] : null;
  const wingArtworks = wing ? artworks.filter((a) => a.wingId === wing.id) : [];

  const [layoutOverride, setLayoutOverride] = useState<{
    slug: string;
    layout: WingLayoutStyle;
  } | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [returnEl, setReturnEl] = useState<HTMLElement | null>(null);

  const viewLayout: WingLayoutStyle =
    layoutOverride && layoutOverride.slug === slug
      ? layoutOverride.layout
      : (wing?.layoutStyle ?? "editorial");

  useEffect(() => {
    if (wing) {
      document.title = `${wing.title} | PhotoCollect`;
    }
  }, [wing]);

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StateNotice
          kind="loading"
          title="Membuka ruang pameran"
          description="Menyiapkan karya dan catatan kuratorial untuk ruang ini."
        />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StateNotice
          kind="error"
          title="Ruang pameran tidak dapat dimuat"
          description={errorMessage ?? "Terjadi kendala saat mengambil data."}
          action={
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
            >
              Coba Lagi
            </button>
          }
        />
      </div>
    );
  }

  if (!wing) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StateNotice
          kind="empty"
          title="Ruang pameran tidak ditemukan"
          description="Ruang yang kamu tuju mungkin sudah dihapus, diganti namanya, atau bersifat privat."
          action={
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink"
            >
              Kembali ke Lobi Museum
            </Link>
          }
        />
      </div>
    );
  }

  const wingNumber = String(wingIndex + 1).padStart(2, "0");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Navigasi pindah antar ruang */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
        <Link
          href="/#denah-ruang"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm text-ink-muted hover:text-ink"
        >
          <IconArrowLeft className="h-4 w-4" />
          <span>Kembali ke Denah Museum</span>
        </Link>

        <nav aria-label="Pindah sayap ruang" className="flex flex-wrap items-center gap-2">
          {wings.map((item, idx) => {
            const current = item.id === wing.id;
            return (
              <Link
                key={item.id}
                href={`/ruang/${item.slug}`}
                aria-current={current ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border px-3 text-xs transition-colors ${
                  current
                    ? "border-accent bg-accent font-medium text-accent-ink"
                    : "border-hairline bg-surface text-ink-muted hover:border-edge hover:text-ink"
                }`}
              >
                <span className="font-mono-catalog">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Kepala Ruang Pameran */}
      <header className="grid grid-cols-1 gap-8 py-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3 font-mono-catalog text-xs text-ink-muted">
            <span className="text-accent">RUANG {wingNumber}</span>
            <span>· {wingArtworks.length} karya</span>
            {wing.visibility === "private" && (
              <span className="inline-flex items-center gap-1 border border-edge px-2 py-0.5 text-ink">
                <IconLock className="h-3 w-3" />
                Privat
              </span>
            )}
          </div>

          <h1
            className="mt-2 font-display font-medium leading-tight text-ink"
            style={{ fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)" }}
          >
            {wing.title}
          </h1>

          {wing.curatorialNote && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
              {wing.curatorialNote}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
          <div
            role="group"
            aria-label="Pilih gaya tata letak dinding"
            className="inline-flex flex-wrap gap-1.5 rounded-[4px] border border-hairline bg-surface p-1 lg:flex-nowrap"
          >
            {LAYOUT_OPTIONS.map((opt) => {
              const active = viewLayout === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLayoutOverride({ slug, layout: opt.value })}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[3px] px-3 text-xs font-medium transition-colors ${
                    active
                      ? "bg-accent text-accent-ink"
                      : "text-ink-muted hover:bg-muted hover:text-ink"
                  }`}
                >
                  {opt.value === "editorial" && <IconLayoutEditorial className="h-3.5 w-3.5" />}
                  {opt.value === "corridor" && <IconLayoutCorridor className="h-3.5 w-3.5" />}
                  {opt.value === "archival" && <IconLayoutArchival className="h-3.5 w-3.5" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={`/kurator?ruang=${encodeURIComponent(wing.id)}`}
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-accent underline-offset-4 hover:underline"
          >
            Unggah Foto ke Ruang Ini
          </Link>
        </div>
      </header>

      {/* Isi Dinding Pameran */}
      <section aria-label={`Pajangan ${wing.title}`} className="border-t border-hairline pt-12">
        {wingArtworks.length === 0 ? (
          <StateNotice
            kind="empty"
            title="Dinding ruang ini masih kosong"
            description={`Belum ada foto yang dipajang di ruang "${wing.title}". Unggah jepretan pertamamu ke ruang ini melalui Ruang Kurator.`}
            action={
              <Link
                href={`/kurator?ruang=${encodeURIComponent(wing.id)}`}
                className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[var(--accent-hover)]"
              >
                Unggah ke Ruang {wing.title}
              </Link>
            }
          />
        ) : (
          <WingExhibition
            artworks={wingArtworks}
            layoutStyle={viewLayout}
            onInspect={(idx, trigger) => {
              setLightboxIndex(idx);
              setReturnEl(trigger);
            }}
          />
        )}
      </section>

      <ArtworkLightbox
        artworks={wingArtworks}
        activeIndex={lightboxIndex}
        wings={wings}
        returnFocusTo={returnEl}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}

export default function WingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <StateNotice
            kind="loading"
            title="Membuka ruang pameran"
            description="Menyiapkan karya dan catatan kuratorial untuk ruang ini."
          />
        </div>
      }
    >
      <WingPageContent />
    </Suspense>
  );
}
