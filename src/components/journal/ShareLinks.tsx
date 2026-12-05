"use client";

import { useState } from "react";

/** Figma 109:2143 — SHARE: WhatsApp · Pinterest · Copy link. */
export default function ShareLinks({ title, path, image }: { title: string; path: string; image: string }) {
  const [copied, setCopied] = useState(false);

  // Built at click time so the links use whatever domain the site is served from.
  const url = () => new URL(path, window.location.origin).toString();

  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");

  const copy = async () => {
    const text = url();
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard API blocked (permissions, older browsers): fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const link = "t-ui text-ink underline underline-offset-4 decoration-1 transition-colors hover:text-primary";

  return (
    <div className="flex flex-wrap items-center gap-5 border-t border-ink/15 pt-4">
      <p className="t-label text-muted">Share</p>
      <button type="button" className={link} onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url()}`)}`)}>
        WhatsApp
      </button>
      <button
        type="button"
        className={link}
        onClick={() =>
          open(
            `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url())}&media=${encodeURIComponent(
              new URL(image, window.location.origin).toString(),
            )}&description=${encodeURIComponent(title)}`,
          )
        }
      >
        Pinterest
      </button>
      <button type="button" className={link} onClick={copy}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      <span className="sr-only" role="status">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
