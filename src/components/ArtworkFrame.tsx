"use client";

import type { Artwork } from "@/lib/types";
import { formatExifTokens } from "@/lib/validation";

interface ArtworkFrameProps {
  artwork: Artwork;
  wingTitle?: string;
  priority?: boolean;
  placardPosition?: "below" | "side";
  matSize?: "compact" | "generous";
  onInspect: (artwork: Artwork, trigger: HTMLButtonElement | null) => void;
}

export function ArtworkFrame({
  artwork,
  wingTitle,
  priority = false,
  placardPosition = "below",
  matSize = "generous",
  onInspect,
}: ArtworkFrameProps) {
  const exifTokens = formatExifTokens(artwork.exif);
  const padClass = matSize === "generous" ? "p-3 sm:p-5" : "p-2.5 sm:p-3";

  const frameButton = (
    <button
      type="button"
      onClick={(e) => onInspect(artwork, e.currentTarget)}
      aria-label={`Lihat karya ${artwork.title} dalam layar penuh`}
      className={`museum-mat group block w-full text-left ${padClass}`}
    >
      <div
        className="relative w-full overflow-hidden bg-muted"
        style={{ aspectRatio: `${artwork.width} / ${artwork.height}` }}
      >
        <img
          src={artwork.imageUrl}
          alt={artwork.title}
          width={artwork.width}
          height={artwork.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
        />
      </div>
    </button>
  );

  const placard = (
    <figcaption className={placardPosition === "side" ? "flex flex-col justify-end" : "mt-3.5"}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-catalog text-xs text-ink-muted">
        <span>{artwork.catalogCode}</span>
        {wingTitle && <span>· {wingTitle}</span>}
        {artwork.isPlaceholder && (
          <span className="border border-hairline bg-muted px-1.5 py-0.5 text-[11px] text-ink-muted">
            Contoh
          </span>
        )}
      </div>

      <h3 className="mt-1.5 font-display text-xl font-medium leading-snug text-ink sm:text-2xl">
        {artwork.title}
      </h3>

      {artwork.caption && (
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
          {artwork.caption}
        </p>
      )}

      {(artwork.location || artwork.capturedAt || exifTokens.length > 0) && (
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
          {artwork.location && <span>{artwork.location}</span>}
          {artwork.capturedAt && (
            <span className="font-mono-catalog">{artwork.capturedAt}</span>
          )}
          {exifTokens.length > 0 && (
            <span className="font-mono-catalog">{exifTokens.join(" · ")}</span>
          )}
        </div>
      )}
    </figcaption>
  );

  if (placardPosition === "side") {
    return (
      <figure className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-8">{frameButton}</div>
        <div className="lg:col-span-4 lg:pb-2">{placard}</div>
      </figure>
    );
  }

  return (
    <figure className="w-full">
      {frameButton}
      {placard}
    </figure>
  );
}
