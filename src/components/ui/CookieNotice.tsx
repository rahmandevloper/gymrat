"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

const STORAGE_KEY = "irf_cookie_consent_v1";

export function CookieNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) setShow(true);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const accept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "accepted");
    } catch {
      // Ignore storage restrictions
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="no-print fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:bottom-4 sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-2xl sm:-translate-x-1/2">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0E1015]/95 p-4 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-lime-iron" />
          <p className="text-xs leading-relaxed text-zinc-300">
            We use essential cookies to keep your login session secure and
            verify memberships. Read our{" "}
            <Link href="/privacy" className="font-semibold text-white underline hover:text-lime-iron">
              Privacy Policy
            </Link>{" "}
            for details.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={accept}
            className="rounded-full bg-lime-iron px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-obsidian transition-colors hover:bg-lime-hover"
          >
            Got it
          </button>
          <button
            type="button"
            onClick={accept}
            aria-label="Close privacy notice"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
