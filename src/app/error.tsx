"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center">
      <AlertTriangle className="h-12 w-12 text-amber-400" />
      <h1 className="mt-4 font-display text-4xl font-extrabold uppercase text-white">
        Something Went Wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        An unexpected error occurred. Please retry or return to the homepage.
      </p>
      <div className="mt-7 flex gap-3">
        <button type="button" onClick={() => reset()} className="btn-primary">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
        <Link href="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
