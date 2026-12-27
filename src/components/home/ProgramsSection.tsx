"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Gauge, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import type { Program } from "@/lib/types";

interface ProgramsSectionProps {
  programs: Program[];
}

export function ProgramsSection({ programs }: ProgramsSectionProps) {
  const [selected, setSelected] = useState<Program | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="programs"
      className="relative border-t border-white/[0.06] bg-[#070709] py-16 sm:py-24 lg:py-32"
    >
      <div className="container-iron">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="label-eyebrow">
              <span className="h-px w-8 bg-lime-iron" />
              Training Programs
            </span>
            <h2 className="section-heading mt-4">
              Engineered For <span className="text-lime-iron">Every Goal</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Eight specialized training disciplines led by certified coaches on
            championship-grade equipment.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((program, idx) => (
            <Reveal key={program.id} delay={(idx % 4) * 0.06}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1015] transition-all duration-300 hover:border-lime-iron/45 hover:-translate-y-1.5">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={program.image_url}
                    alt={program.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1015] via-black/20 to-transparent" />
                  <div className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md">
                    {program.difficulty}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                    {program.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">
                    {program.short_description}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelected(program)}
                    className="mt-5 inline-flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs font-bold uppercase tracking-[0.18em] text-lime-iron transition-colors hover:text-white"
                  >
                    <span>Learn More</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Program Details Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              className="relative max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0D0F14] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md hover:border-lime-iron hover:text-lime-iron"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/9] w-full">
                <Image
                  src={selected.image_url}
                  alt={selected.title}
                  fill
                  sizes="600px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F14] via-transparent to-transparent" />
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-lime-iron">
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5" />
                    {selected.difficulty}
                  </span>
                  <span className="text-zinc-600">•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {selected.duration_label}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-3xl font-extrabold uppercase text-white">
                  {selected.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                  {selected.full_description}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/#membership"
                    onClick={() => setSelected(null)}
                    className="btn-primary w-full sm:flex-1"
                  >
                    Join This Program
                  </Link>
                  <Link
                    href="/#schedule"
                    onClick={() => setSelected(null)}
                    className="btn-secondary w-full sm:flex-1"
                  >
                    View Schedule
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
