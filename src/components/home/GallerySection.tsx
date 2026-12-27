"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Expand, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/lib/types";

interface GallerySectionProps {
  items: GalleryItem[];
}

export function GallerySection({ items }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["All", ...unique];
  }, [items]);

  const filtered = useMemo(
    () =>
      activeCategory === "All"
        ? items
        : items.filter((i) => i.category === activeCategory),
    [activeCategory, items]
  );

  return (
    <section
      id="gallery"
      className="relative border-t border-white/[0.06] bg-[#070709] py-16 sm:py-24 lg:py-32"
    >
      <div className="container-iron">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="label-eyebrow">
              <span className="h-px w-8 bg-lime-iron" />
              Inside The Club
            </span>
            <h2 className="section-heading mt-4">
              Built For <span className="text-lime-iron">Focus & Intensity</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-all",
                  activeCategory === cat
                    ? "border-lime-iron bg-lime-iron text-obsidian"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item, idx) => (
            <Reveal key={item.id} delay={(idx % 4) * 0.05}>
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1015] text-left"
              >
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                <div className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-0 backdrop-blur-md transition-all group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" />
                </div>
                <div className="absolute bottom-3.5 left-3.5 right-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime-iron">
                    {item.category}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-white">
                    {item.title}
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={lightbox.title}
              className="relative max-h-[90svh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0A0B0F]"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close gallery view"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:border-lime-iron hover:text-lime-iron"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={lightbox.image_url}
                  alt={lightbox.title}
                  fill
                  sizes="1000px"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime-iron">
                    {lightbox.category}
                  </p>
                  <p className="font-display text-xl font-bold uppercase text-white">
                    {lightbox.title}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
