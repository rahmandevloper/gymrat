import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-iron text-obsidian transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-extrabold uppercase tracking-[0.06em] text-white">
          IRON <span className="text-lime-iron">REP</span>
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.34em] text-zinc-400">
          FITNESS
        </span>
      </span>
    </Link>
  );
}
