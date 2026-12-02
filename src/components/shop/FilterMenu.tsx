"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MaskIcon } from "@/components/ui/primitives";

const MENU_W = 220;

/**
 * Pill button that opens a small menu of options (Figma "Inner/Filter").
 * `multiple` → checkboxes (filters); otherwise a single choice (sort).
 */
export default function FilterMenu({
  label,
  options,
  selected,
  onToggle,
  multiple = true,
  align = "left",
}: {
  label: string;
  options: readonly { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  multiple?: boolean;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  // Which edge the menu lines up with — flips to the right edge when a
  // left-aligned menu would run off a narrow screen.
  const [side, setSide] = useState(align);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const count = multiple ? selected.length : 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          if (!open && root.current) {
            const r = root.current.getBoundingClientRect();
            setSide(align === "left" && r.left + MENU_W > window.innerWidth - 12 ? "right" : align);
          }
          setOpen((o) => !o);
        }}
        className={`t-ui flex items-center gap-2 rounded-full border py-2.5 pl-[18px] pr-3.5 text-ink transition-colors duration-300 hover:border-ink/60 ${
          open || count ? "border-ink/60 bg-sand/40" : "border-ink/25"
        }`}
      >
        {label}
        {count > 0 && <span className="text-primary">({count})</span>}
        <MaskIcon src="/icons/chevron.svg" size={12} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          style={{ minWidth: MENU_W }}
          className={`absolute top-full z-30 mt-2 rounded-2xl border border-ink/10 bg-bg p-2 shadow-[0_18px_40px_-18px_rgba(20,10,20,0.35)] ${
            side === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((o) => {
            const on = selected.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                role={multiple ? "menuitemcheckbox" : "menuitemradio"}
                aria-checked={on}
                onClick={() => {
                  onToggle(o.id);
                  if (!multiple) setOpen(false);
                }}
                className="t-ui flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-ink transition-colors hover:bg-sand/40"
              >
                <span
                  aria-hidden
                  className={`grid size-4 shrink-0 place-items-center border border-ink/40 ${multiple ? "rounded-[4px]" : "rounded-full"} ${
                    on ? "border-primary bg-primary" : ""
                  }`}
                >
                  {on && <span className={`bg-bg ${multiple ? "size-1.5 rounded-[1px]" : "size-1.5 rounded-full"}`} />}
                </span>
                {o.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
