"use client";

import Image from "@/components/ui/SmartImage";
import { useState, type MouseEvent } from "react";
import type { GalleryImage } from "@/content/product";
import { MaskIcon } from "@/components/ui/primitives";

/**
 * Figma 105:1941 — Gallery. Thumbnails (left on desktop, below on phones),
 * main photo with hover-to-zoom that follows the cursor, and an "n / N" counter.
 */
export default function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const img = images[active];

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
      {images.length > 1 && (
        <ul
          className="flex gap-3 overflow-x-auto [scrollbar-width:none] md:w-24 md:shrink-0 md:flex-col md:overflow-visible lg:max-h-[min(780px,calc(100svh-150px))] lg:overflow-y-auto [&::-webkit-scrollbar]:hidden"
          aria-label={`${name} photos`}
          data-lenis-prevent
        >
          {images.map((g, i) => (
            <li key={g.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}: ${g.alt}`}
                aria-current={i === active}
                className={`relative block aspect-[96/120] w-20 overflow-hidden rounded-md transition-opacity duration-300 md:w-24 ${
                  i === active ? "ring-[1.5px] ring-ink" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={g.src} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* On desktop the photo is sized by height so the whole saree always fits on
          screen under the header (max 780px tall); width follows the 680:860 shape. */}
      <div
        className="relative aspect-[680/860] w-full cursor-zoom-in overflow-hidden rounded-xl bg-sand lg:h-[min(780px,calc(100svh-150px))] lg:w-auto"
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
      >
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          priority
          sizes="(min-width: 1024px) 620px, 100vw"
          className="object-cover transition-transform duration-300 ease-out"
          style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
        <p className="pointer-events-none absolute bottom-5 left-6 text-[13px] tracking-[0.01em] text-bg [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
          {active + 1} / {images.length}
        </p>
        <p
          className={`pointer-events-none absolute bottom-4 right-4 hidden items-center gap-2 rounded-full bg-bg py-2 pl-3.5 pr-4 text-[13px] tracking-[0.01em] text-ink transition-opacity duration-300 md:flex ${
            zoom ? "opacity-0" : "opacity-100"
          }`}
        >
          <MaskIcon src="/images/product/zoom.svg" size={18} />
          Hover to zoom
        </p>
      </div>
    </div>
  );
}
