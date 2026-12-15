"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getProgress, getServerProgress, subscribeProgress } from "@/lib/imageQueue";

/*
 * A thin gold line along the top of the window that fills as the images on screen reach full
 * quality, then fades away. It never blocks the page: the normal-quality images are already
 * showing underneath. It stays hidden if everything is ready within a moment (cached images).
 */
export default function ImageLoadBar() {
  const { total, done } = useSyncExternalStore(subscribeProgress, getProgress, getServerProgress);
  const [visible, setVisible] = useState(false);
  const active = total > 0 && done < total;

  useEffect(() => {
    // show only if loading takes more than a moment; once done, let the bar fill, then fade it
    const t = active ? setTimeout(() => setVisible(true), 250) : setTimeout(() => setVisible(false), 450);
    return () => clearTimeout(t);
  }, [active]);

  // a small sliver at the start so it reads as "loading" straight away; full once finished
  const width = active ? Math.max(8, (done / total) * 100) : visible ? 100 : 0;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[2px] transition-opacity duration-500"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        className="h-full bg-gold shadow-[0_0_8px_rgba(184,147,42,0.6)] transition-[width] duration-500 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
