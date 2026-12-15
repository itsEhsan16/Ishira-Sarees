"use client";

import NextImage, { getImageProps, type ImageProps } from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { isReady, register, subscribe } from "@/lib/imageQueue";

/*
 * Drop-in for next/image, used for every image on the site.
 *
 * 1. While nothing has arrived, a soft shimmer fills the image's space (never a blank box).
 * 2. The normal-quality version (quality 75, sized to the screen) shows first. It is small, so it
 *    appears quickly even on a slow connection.
 * 3. The full-quality version (quality 100, sized to the screen and retina displays) downloads in
 *    the background via src/lib/imageQueue.ts, starting as soon as the page lands, and replaces
 *    the first one the moment it is ready.
 *
 * `original`: the full-quality step uses the untouched source file instead (no resizing or
 * re-encoding). Use it for photos that must stay exactly as supplied.
 *
 * SVGs, data/blob URLs and images marked `unoptimized` are shown as they are.
 */

const shimmer = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" preserveAspectRatio="none"><defs><linearGradient id="g"><stop offset="0" stop-color="#b8932a" stop-opacity="0.06"/><stop offset="0.5" stop-color="#b8932a" stop-opacity="0.16"/><stop offset="1" stop-color="#b8932a" stop-opacity="0.06"/></linearGradient></defs><rect width="400" height="300" fill="#b8932a" fill-opacity="0.06"/><rect width="400" height="300" fill="url(#g)"><animate attributeName="x" from="-400" to="400" dur="1.4s" repeatCount="indefinite"/></rect></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` as const;
})();

type Props = ImageProps & { original?: boolean };

function srcString(src: ImageProps["src"]) {
  if (typeof src === "string") return src;
  return "default" in src ? src.default.src : src.src;
}

const noop = () => () => {};

export default function Image({ original, ...props }: Props) {
  const src = srcString(props.src);
  const passthrough = props.unoptimized || /\.svg(\?|$)/i.test(src) || /^(data|blob):/.test(src);

  const ref = useRef<HTMLImageElement>(null);
  const key = `${src}|${original ? "orig" : "q100"}|${props.sizes ?? ""}|${props.width ?? ""}`;

  const highReady = useSyncExternalStore(
    passthrough ? noop : (cb) => subscribe(key, cb),
    () => !passthrough && isReady(key),
    () => false,
  );

  const eager = !!(props.preload || props.priority || props.loading === "eager" || props.fetchPriority === "high");

  useEffect(() => {
    if (passthrough || isReady(key)) return;
    const { props: high } = getImageProps({
      ...props,
      quality: 100,
      unoptimized: original || undefined,
    });
    register(key, { src: high.src, srcSet: high.srcSet, sizes: high.sizes }, ref.current, eager);
    // the full-quality URL depends only on what the key captures
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, passthrough, eager]);

  if (passthrough) return <NextImage {...props} />;

  return (
    <NextImage
      {...props}
      ref={ref}
      quality={highReady ? 100 : props.quality}
      unoptimized={highReady && original ? true : undefined}
      placeholder={props.placeholder ?? shimmer}
    />
  );
}
