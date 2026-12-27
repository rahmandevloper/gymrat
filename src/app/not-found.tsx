import Link from "next/link";
import { ArrowLeft, Dumbbell } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-iron/30 bg-lime-iron/10 text-lime-iron">
        <Dumbbell className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs font-bold uppercase tracking-[0.3em] text-lime-iron">
        Error 404
      </p>
      <h1 className="mt-3 font-display text-5xl font-extrabold uppercase text-white sm:text-6xl">
        Rep Not Found.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
        The page you&apos;re looking for has moved or doesn&apos;t exist. Head back to the
        training floor and keep going.
      </p>
      <Link href="/" className="btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" />
        Back To Home
      </Link>
    </div>
  );
}
