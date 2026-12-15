"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/** A button that runs one admin action, then reloads the page data. */
export default function ActionButton({
  run,
  children,
  className,
  confirmText,
  done,
}: {
  run: () => Promise<unknown>;
  children: React.ReactNode;
  className?: string;
  confirmText?: string;
  done?: string;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const router = useRouter();
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        className={className}
        onClick={() => {
          if (confirmText && !confirm(confirmText)) return;
          start(async () => {
            const r = (await run()) as { ok?: boolean; error?: string } | undefined;
            if (r && r.ok === false) setMsg(r.error ?? "That didn't work.");
            else {
              setMsg(done ?? "");
              router.refresh();
            }
          });
        }}
      >
        {pending ? "…" : children}
      </button>
      {msg && <span className="text-[12px] text-muted">{msg}</span>}
    </span>
  );
}
