"use client";

import { useRef } from "react";
import type { Artwork, WingLayoutStyle } from "@/lib/types";
import { ArtworkFrame } from "./ArtworkFrame";
import { IconArrowLeft, IconArrowRight } from "./Icons";

interface WingExhibitionProps {
  artworks: Artwork[];
  layoutStyle: WingLayoutStyle;
  onInspect: (index: number, trigger: HTMLButtonElement | null) => void;
}

export function WingExhibition({
  artworks,
  layoutStyle,
  onInspect,
}: WingExhibitionProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (layoutStyle === "corridor") {
    const scrollByStep = (direction: -1 | 1) => {
      const el = trackRef.current;
      if (!el) return;
      el.scrollBy({ left: direction * Math.max(420, el.clientWidth * 0.65), behavior: "smooth" });
    };

    return (
      <div className="space-y-5">
        <div className="hidden items-center justify-between lg:flex">
          <p className="text-sm text-ink-muted">
            Telusuri lorong pameran dari kiri ke kanan, atau klik bingkai untuk membuka plakat lengkap.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Geser lorong ke kiri"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-surface text-ink hover:bg-muted"
            >
              <IconArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Geser lorong ke kanan"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-edge bg-surface text-ink hover:bg-muted"
            >
              <IconArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Di layar < lg meluruh vertikal bersih (R-03); di desktop menjadi lorong horizontal sejajar mata */}
        <div
          ref={trackRef}
          className="corridor-track flex flex-col gap-10 lg:flex-row lg:items-end lg:gap-12 lg:overflow-x-auto lg:pb-6"
        >
          {artworks.map((art, index) => (
            <div
              key={art.id}
              className="w-full shrink-0 lg:w-[440px] xl:w-[490px]"
            >
              <ArtworkFrame
                artwork={art}
                priority={index === 0}
                onInspect={(_a, trigger) => onInspect(index, trigger)}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layoutStyle === "archival") {
    return (
      <div className="columns-1 gap-8 space-y-10 sm:columns-2 lg:columns-3">
        {artworks.map((art, index) => (
          <div key={art.id} className="break-inside-avoid">
            <ArtworkFrame
              artwork={art}
              priority={index === 0}
              matSize="compact"
              onInspect={(_a, trigger) => onInspect(index, trigger)}
            />
          </div>
        ))}
      </div>
    );
  }

  // Default: Dinding Editorial (asimetris: 1 karya utama + pasangan diptych bergantian)
  const blocks: Array<{ kind: "solo"; idx: number } | { kind: "pair"; idxs: number[] }> = [];
  let cursor = 0;
  while (cursor < artworks.length) {
    if (cursor === 0 || cursor % 3 === 0 || cursor === artworks.length - 1) {
      blocks.push({ kind: "solo", idx: cursor });
      cursor += 1;
    } else {
      blocks.push({ kind: "pair", idxs: [cursor, cursor + 1] });
      cursor += 2;
    }
  }

  return (
    <div className="space-y-16 sm:space-y-24">
      {blocks.map((block, bIndex) => {
        if (block.kind === "solo") {
          const art = artworks[block.idx];
          return (
            <div key={art.id} className="museum-reveal">
              <ArtworkFrame
                artwork={art}
                priority={block.idx === 0}
                placardPosition="side"
                onInspect={(_a, trigger) => onInspect(block.idx, trigger)}
              />
            </div>
          );
        }

        const [firstIdx, secondIdx] = block.idxs;
        return (
          <div
            key={`pair-${bIndex}`}
            className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-start md:gap-10"
          >
            <div className="md:col-span-6">
              <ArtworkFrame
                artwork={artworks[firstIdx]}
                onInspect={(_a, trigger) => onInspect(firstIdx, trigger)}
              />
            </div>
            <div className="md:col-span-5 md:col-start-8 md:mt-16">
              <ArtworkFrame
                artwork={artworks[secondIdx]}
                onInspect={(_a, trigger) => onInspect(secondIdx, trigger)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
