"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="no-print fixed bottom-24 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#101218]/85 text-white backdrop-blur-lg transition-all duration-200 hover:-translate-y-1 hover:border-lime-iron hover:text-lime-iron hover:shadow-[0_0_24px_rgba(198,255,0,0.28)] sm:bottom-6 sm:left-6 sm:right-auto"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
