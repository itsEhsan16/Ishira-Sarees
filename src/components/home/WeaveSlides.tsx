"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { weave } from "@/content/home";
import { ArrowIcon } from "@/components/ui/primitives";

const INTERVAL = 4500;

/**
 * The four Weave steps as a self-playing slideshow: square image left, text
 * right; it moves right to left every few seconds and loops. It only plays
 * while on screen, pauses on hover or keyboard focus, and doesn't play at all
 * for people who prefer reduced motion. Arrows and dots move it by hand.
 */
export default function WeaveSlides() {
  const steps = weave.chapters;
  const n = steps.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [offset, setOffset] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);

  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);

  // Slide so the current step lines up with the left edge of the track.
  useEffect(() => {
    const measure = () => {
      const el = track.current?.children[index] as HTMLElement | undefined;
      setOffset(el ? el.offsetLeft - (track.current?.firstElementChild as HTMLElement).offsetLeft : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [index]);

  // Play only while the section is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, visible, go]);

  const btn =
    "grid size-11 place-items-center rounded-full border border-bg/35 transition-colors duration-300 hover:border-gold hover:bg-bg/5";

  return (
    <div
      ref={root}
      className="mt-section"
      role="region"
      aria-roledescription="carousel"
      aria-label="How a saree is made, step by step"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden">
        <ol
          ref={track}
          className="flex gap-[clamp(24px,4vw,64px)] transition-transform duration-[1100ms] ease-(--ease-silk)"
          style={{ transform: `translateX(-${offset}px)` }}
        >
          {steps.map((c, i) => (
            <li
              key={c.title}
              className={`grid w-full shrink-0 gap-7 transition-opacity duration-700 md:w-[min(1000px,82%)] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-[clamp(32px,4.5vw,64px)] lg:grid-cols-[auto_minmax(0,1fr)] ${
                i === index ? "opacity-100" : "opacity-40"
              }`}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={i !== index}
              inert={i !== index}
            >
              <div className="relative aspect-square overflow-hidden rounded-2xl lg:h-[min(56svh,480px)]">
                <Image src={c.image} alt="" fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
              </div>
              <div className="flex max-w-[400px] flex-col items-start gap-4">
                <p className="t-label text-gold">
                  {c.numeral} <span className="text-bg/60">/ {n}</span>
                </p>
                <h3 className="font-serif text-[clamp(26px,2.2vw,34px)] leading-[1.1] tracking-[-0.01em]">{c.title}</h3>
                <div className="h-px w-12 bg-gold" />
                <p className="t-body-m text-bg/85">{c.body}</p>
                <p className="t-label text-gold">{c.meta}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          {steps.map((c, i) => (
            <button
              key={c.title}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${c.numeral}: ${c.title}`}
              aria-current={i === index ? "step" : undefined}
              className="group grid h-6 place-items-center"
            >
              <span
                className={`block h-px transition-all duration-500 ${i === index ? "w-12 bg-gold" : "w-6 bg-bg/35 group-hover:bg-bg/70"}`}
              />
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => go(index - 1)} className={btn} aria-label="Previous step">
            <ArrowIcon tone="bg" flip />
          </button>
          <button type="button" onClick={() => go(index + 1)} className={btn} aria-label="Next step">
            <ArrowIcon tone="bg" />
          </button>
        </div>
      </div>
    </div>
  );
}
